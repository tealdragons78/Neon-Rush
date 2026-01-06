// Custom Level Overrides - Example File
// This is an example of what an exported custom-levels.js file looks like
// DO NOT USE THIS FILE - Export your own from the Level Manager!

const CUSTOM_LEVEL_OVERRIDES = {
  "1": {
    "objects": [
      {
        "type": "spike",
        "x": 800,
        "y": 560
      },
      {
        "type": "coin",
        "x": 1000,
        "y": 400
      },
      {
        "type": "platform",
        "x": 1200,
        "y": 450
      }
    ],
    "speed": 7
  }
  // More levels would be listed here...
};

// Auto-load custom levels when the page loads
if (typeof localStorage !== 'undefined') {
    localStorage.setItem('officialLevelOverrides', JSON.stringify(CUSTOM_LEVEL_OVERRIDES));
    console.log('Custom levels loaded successfully!');
}
