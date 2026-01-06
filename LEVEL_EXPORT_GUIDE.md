# Level Export Guide - Neon Rush

## How to Make Your Custom Levels Permanent

When you edit official levels in the Level Manager, they're saved to your browser's localStorage. To make these changes permanent and shareable, follow these steps:

### Step 1: Export Your Modified Levels

1. Open the game and go to **"MANAGE LEVELS"** from the main menu
2. Edit any levels you want to customize
3. Click the **"📥 EXPORT MODIFIED LEVELS"** button
4. A file called `custom-levels.js` will be downloaded

### Step 2: Add the File to Your Game

1. Place the downloaded `custom-levels.js` file in the same folder as your game files (where `index.html` and `game.js` are)

2. Open `index.html` in a text editor

3. Find this section near the bottom:
   ```html
   <!-- Add custom-levels.js here if you've exported modified levels -->
   <!-- <script src="custom-levels.js"></script> -->
   <script src="game.js"></script>
   ```

4. Uncomment the custom-levels.js line so it looks like this:
   ```html
   <!-- Add custom-levels.js here if you've exported modified levels -->
   <script src="custom-levels.js"></script>
   <script src="game.js"></script>
   ```

### Step 3: Test Your Game

1. Open `index.html` in a browser
2. Your custom levels will automatically load!
3. Anyone who opens your game will see your modified levels

### Important Notes

- **The custom-levels.js file MUST be loaded BEFORE game.js**
- You can export multiple times - each export will overwrite the previous file
- To share your game with custom levels, include the `custom-levels.js` file with your game files
- Players can still reset individual levels to defaults using the Level Manager

### Importing Levels

You can also import a `custom-levels.js` file:

1. Go to **"MANAGE LEVELS"**
2. Click **"📤 IMPORT LEVELS FILE"**
3. Select a `custom-levels.js` file
4. The levels will be merged with your existing custom levels

### Reverting to Defaults

To remove all custom levels:
1. Go to **"MANAGE LEVELS"**
2. Click the **"↺ Reset"** button on each modified level
3. Or delete the `custom-levels.js` file and remove the script tag from `index.html`

---

**Pro Tip:** Keep a backup of your `custom-levels.js` file in case you want to restore your custom levels later!
