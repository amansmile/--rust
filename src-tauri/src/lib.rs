use tauri::Manager;
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;

// Store pet position for hit testing
struct PetBounds {
    x: i32,
    y: i32,
    width: i32,
    height: i32,
}

static PET_BOUNDS: std::sync::OnceLock<Arc<Mutex<PetBounds>>> = std::sync::OnceLock::new();

// Command to update pet position from frontend
#[tauri::command]
fn update_pet_position(x: i32, y: i32, width: i32, height: i32) {
    println!("[TAURI] Pet position updated: x={}, y={}, w={}, h={}", x, y, width, height);
    if let Some(bounds) = PET_BOUNDS.get() {
        if let Ok(mut b) = bounds.lock() {
            b.x = x;
            b.y = y;
            b.width = width;
            b.height = height;
        }
    }
}

// Command to exit the application
#[tauri::command]
fn exit_app(app_handle: tauri::AppHandle) {
    app_handle.exit(0);
}

#[cfg(target_os = "windows")]
fn get_cursor_position() -> Option<(i32, i32)> {
    use windows::Win32::UI::WindowsAndMessaging::GetCursorPos;
    use windows::Win32::Foundation::POINT;
    
    let mut point = POINT { x: 0, y: 0 };
    unsafe {
        if GetCursorPos(&mut point).is_ok() {
            return Some((point.x, point.y));
        }
    }
    None
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  // Initialize pet bounds
  let _ = PET_BOUNDS.set(Arc::new(Mutex::new(PetBounds {
      x: 50,
      y: 50,
      width: 200,
      height: 200,
  })));

  tauri::Builder::default()
    .invoke_handler(tauri::generate_handler![update_pet_position, exit_app])
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      
      #[cfg(target_os = "windows")]
      {
        use tauri::window::Color;
        if let Some(window) = app.webview_windows().values().next() {
          // Set window to full screen size based on monitor
          if let Ok(Some(monitor)) = window.primary_monitor() {
              let size = monitor.size();
              let _ = window.set_size(tauri::Size::Physical(*size));
              let _ = window.set_position(tauri::Position::Physical(tauri::PhysicalPosition { x: 0, y: 0 }));
          }

          // Set transparent background
          let _ = window.set_background_color(Some(Color(0, 0, 0, 0)));
          // DEBUG: Start with click-through DISABLED to test if clicking works
          let _ = window.set_ignore_cursor_events(false);
          
          // Clone for the mouse tracking thread
          let window_clone = window.clone();
          let bounds = PET_BOUNDS.get().unwrap().clone();
          
          // Start mouse tracking thread
          thread::spawn(move || {
              let mut was_over_pet = false;
              let mut log_counter = 0;
              
              loop {
                  thread::sleep(Duration::from_millis(10)); // 100fps for responsiveness
                  
                  if let Some((mx, my)) = get_cursor_position() {
                      let scale_factor = window_clone.scale_factor().unwrap_or(1.0);
                      
                      let (is_over_pet, bounds_info) = {
                          if let Ok(b) = bounds.lock() {
                              // Convert logical bounds to physical pixels
                              let px = (b.x as f64 * scale_factor) as i32;
                              let py = (b.y as f64 * scale_factor) as i32;
                              let pw = (b.width as f64 * scale_factor) as i32;
                              let ph = (b.height as f64 * scale_factor) as i32;
                              
                              let padding = (40.0 * scale_factor) as i32;
                              let over = mx >= px - padding && mx <= px + pw + padding &&
                                        my >= py - padding && my <= py + ph + padding;
                              (over, format!("logical: ({},{}) {}x{}, physical: ({},{}) {}x{}, scale: {}", b.x, b.y, b.width, b.height, px, py, pw, ph, scale_factor))
                          } else {
                              (false, "lock failed".to_string())
                          }
                      };
                      
                      // Log every 100 iterations (about once per second)
                      log_counter += 1;
                      if log_counter >= 100 {
                          log_counter = 0;
                          println!("[MOUSE] pos: ({},{}), {}, over_pet: {}", mx, my, bounds_info, is_over_pet);
                      }
                      
                      if is_over_pet != was_over_pet {
                          was_over_pet = is_over_pet;
                          println!("[MOUSE] State changed! over_pet: {}, setting ignore_cursor to {}", is_over_pet, !is_over_pet);
                          let _ = window_clone.set_ignore_cursor_events(!is_over_pet);
                      }
                  }
              }
          });
        }
      }
      
      Ok(())
    })
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
