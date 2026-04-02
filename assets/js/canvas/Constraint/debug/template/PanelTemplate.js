import AbstractDebugTemplate from "./AbstractDebugTemplate";

export default class PanelTemplate extends AbstractDebugTemplate {
    build() {
        return `
            <style>
                #constraint-debugger-panel {
                    position: absolute;
                    top: 10px;
                    right: 410px; /* inset from right so it clears canvas toolbar / UI (was 10px) */
                    width: 320px;
                    background-color: rgba(255, 255, 255, 0.96);
                    border: 1px solid #ccc;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                    border-radius: 8px;
                    z-index: 10000;
                    font-family: 'Segoe UI', sans-serif;
                    font-size: 14px;
                    transition: width 0.3s, height 0.3s;
                    overflow: hidden;
                }
                
                /* Header Styling */
                .cd-main-header {
                    padding: 10px 15px;
                    background: #f1f1f1;
                    border-bottom: 1px solid #ddd;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    cursor: pointer;
                    user-select: none;
                }
                .cd-main-header h3 {
                    margin: 0;
                    font-size: 15px;
                    font-weight: 600;
                    color: #333;
                }
                .cd-controls {
                    display: flex;
                    gap: 8px;
                }

                /* Content Area */
                #cd-content {
                    max-height: 80vh;
                    overflow-y: auto;
                    padding: 15px;
                    transition: max-height 0.3s ease-in-out;
                }
                
                /* Minimized State */
                #constraint-debugger-panel.minimized {
                    width: 200px;
                }
                #constraint-debugger-panel.minimized #cd-content {
                    max-height: 0; /* Hides content */
                    padding: 0 15px; /* Keeps horizontal padding to prevent jumpiness, or set to 0 */
                    overflow: hidden;
                }
                #constraint-debugger-panel.minimized .cd-btn-refresh {
                    display: none;
                }

                /* Buttons */
                .cd-btn {
                    border: none;
                    background: transparent;
                    cursor: pointer;
                    font-size: 14px;
                    padding: 4px;
                    border-radius: 4px;
                    color: #555;
                }
                .cd-btn:hover { background: #e0e0e0; color: #000; }
                .cd-btn-primary { color: #007bff; font-weight: bold; }
                
                /* List Items */
                .cd-item {
                    border: 1px solid #eee;
                    background: #f9f9f9;
                    border-radius: 6px;
                    padding: 10px;
                    margin-bottom: 10px;
                    transition: background 0.2s, border-color 0.2s;
                }
                
                /* Highlight the UI list item on hover */
                .cd-item:hover {
                    background: #eef7ff;
                    border-color: #007bff;
                }

                .cd-header {
                    display: flex;
                    justify-content: space-between;
                    margin-bottom: 8px;
                    font-weight: 600;
                    color: #333;
                }
                .cd-id { font-size: 0.85em; color: #888; font-weight: normal; }
                .cd-label { display: block; font-size: 0.85em; color: #555; margin-bottom: 4px; }
                .cd-select { width: 100%; padding: 6px; border: 1px solid #ddd; border-radius: 4px; background: white; }
            </style>

            <div id="constraint-debugger-panel">
                <div class="cd-main-header" id="cd-header-bar">
                    <h3>Constraints R-Method Debugger</h3>
                    <div class="cd-controls">
                        <button id="cd-btn-refresh" class="cd-btn cd-btn-primary" title="Refresh">↻</button>
                        <button id="cd-btn-toggle" class="cd-btn" title="Minimize">–</button>
                    </div>
                </div>
                <div id="cd-content">
                <div class="flex items-center gap-2 pb-2">
                  <label for="debug-checkbox" class="inline-flex relative items-center cursor-pointer">
                    <input type="checkbox" id="debug-checkbox" name="active-solver-debug" class="sr-only peer">
                    <div class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer 
                                peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] 
                                after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 
                                after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600">
                    </div>
                    <span class="pl-2 text-sm font-medium text-gray-700">Select Manually</span>
                  </label>
                </div>
                    <div id="cd-list-container"></div>
                </div>
            </div>
        `;
    }
}