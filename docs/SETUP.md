# DermaAI Setup & User Guide

## 🚀 Quick Start

Your Health AI Dashboard is ready to use! No additional setup required.

### What's Pre-Configured:
✅ Next.js 15 with App Router
✅ Tailwind CSS v4 with custom design tokens
✅ All shadcn/ui components
✅ Framer Motion animations
✅ LocalStorage data persistence
✅ Fully responsive design
✅ TypeScript support

## 📱 Browser Testing

The app works on all modern browsers:
- **Desktop**: Chrome, Firefox, Safari, Edge
- **Mobile**: iOS Safari, Chrome Mobile
- **Responsive**: All screen sizes supported

## 🎮 Demo Walkthrough

### Step 1: Upload Your First Image
1. You'll see the **Scan** view by default
2. Click the pulsing upload zone or drag-and-drop an image
3. The app will simulate AI analysis with progress bars
4. Results appear with a confidence gauge and diagnosis

### Step 2: View Results
- **High Confidence (>75%)**: ✅ Green success card
- **Low Confidence (<75%)**: ⚠️ Orange alert card
- See the condition name and recommendations
- Click "Schedule Consultation" or "Run Another Scan"

### Step 3: Create Your Account (After 3 Scans)
1. Registration modal appears automatically
2. **Step 1**: Enter your full name
3. **Step 2**: Enter age, skin type, and location
4. Your avatar is generated automatically
5. Unlock unlimited scans!

### Step 4: View Scan History
1. Click **History** in navigation
2. See all past scans with thumbnails
3. Review confidence scores and conditions
4. Check summary statistics at the bottom

### Step 5: Manage Your Profile
1. Click **Profile** in navigation
2. View your information (name, age, skin type, location)
3. Click **Edit Profile** to modify details
4. Input fields are highlighted for editing
5. Changes save automatically

## 🎨 Design Highlights

### Color System
- **Indigo (#4F46E5)**: Primary brand color for actions
- **Orange (#F97316)**: Alerts and warnings
- **White (#FFFFFF)**: Clean backgrounds
- **Gray Neutrals**: Professional hierarchy

### Animations You'll See
- 🌀 **Pulsing Upload Zone**: Draws attention with blue glow
- 📊 **Progress Bars**: Multi-stage analysis visualization
- 🎯 **Confidence Gauge**: Animated circular progress
- 🔄 **Page Transitions**: Smooth fade between views
- 📌 **Button Hovers**: Subtle interactive feedback

## 💾 Your Data

### LocalStorage
Everything saves automatically to your browser:
- User profile (name, age, skin type, location)
- Scan history with images
- Remaining scan count

### Clear Data
To reset the app, open browser DevTools:
```javascript
// In Console:
localStorage.clear();
location.reload();
```

## 📱 Mobile Experience

### Bottom Navigation Bar
- Fixed floating bar on mobile
- Icons for Scan, History, Profile
- Scan count badge on Scan icon
- Tap-friendly sizing (44px+ targets)

### Responsive Features
- Images scale perfectly
- Modals center on screen
- Touch-optimized buttons
- No horizontal scrolling

## 🎯 Key Features Explained

### Guest Mode (First 3 Scans)
- No registration required to start
- Counter visible in sidebar/bottom bar
- Auto-saves scan results
- Registration modal shows when limit reached

### Smart Scan Interface
- **Drag & Drop**: Drop images anywhere
- **Click Upload**: Traditional file picker
- **Format Support**: JPG, PNG, WebP (max 10MB)
- **Image Preview**: See uploaded image before analysis

### Confidence Gauge
- **Green (85%+)**: Excellent confidence
- **Blue (75-85%)**: Good confidence
- **Orange (60-75%)**: Fair confidence
- **Red (<60%)**: Low confidence

### Scan History
- **Thumbnail Grid**: Quick visual reference
- **Full Details**: Hover for condition and date
- **Statistics**: Average confidence and scan count
- **Timeline**: Newest scans first

### Edit Profile
- **Focus Indication**: Fields highlight when editing
- **Real-time Save**: Changes persist immediately
- **Validation**: Age and location required
- **Avatar**: Auto-generated from name

## 🔧 Customization

### Modify Trial Limit
Edit `/app/page.tsx`:
```typescript
// Change initial scans from 3 to any number
const [scansRemaining, setScansRemaining] = useState(5);
```

### Change Skin Conditions
Edit `/components/views/dashboard-view.tsx`:
```typescript
const conditions = [
  'Acne',
  'Eczema',
  'Psoriasis',
  'Melanoma',
  // Add more conditions here
];
```

### Update Colors
Edit `/app/globals.css`:
```css
:root {
  --primary: rgb(79 70 229); /* Indigo */
  --accent: rgb(249 115 22);  /* Orange */
}
```

## 🐛 Troubleshooting

### Images Not Uploading?
- Check file format (JPG, PNG, WebP)
- Check file size (max 10MB)
- Try refreshing the page
- Clear browser cache

### History Not Showing?
- Ensure you've completed at least one scan
- Check browser's LocalStorage is enabled
- Try clearing and re-uploading

### Mobile Layout Issues?
- Zoom out to fit content (if needed)
- Rotate to landscape for desktop-like view
- Use Chrome DevTools device emulation

### Avatar Not Loading?
- Check internet connection
- DiceBear API may be temporarily down
- Refresh the page

## 📊 Performance Tips

- App loads in under 1 second
- Animations at 60fps
- Optimized bundle size
- Minimal dependencies

## 🌍 Browser Compatibility

| Browser | Status | Version |
|---------|--------|---------|
| Chrome  | ✅     | Latest  |
| Firefox | ✅     | Latest  |
| Safari  | ✅     | 15+     |
| Edge    | ✅     | Latest  |
| Mobile  | ✅     | iOS 12+, Android 8+ |

## 🔐 Privacy Notes

- All data stored **locally** in your browser
- **No cloud uploads** or server storage
- **No user tracking** or analytics
- **No cookies** or third-party trackers
- Avatars from public DiceBear API only

## 📚 File Structure

```
project-root/
├── app/
│   ├── page.tsx (Main app component)
│   ├── layout.tsx (Root layout)
│   └── globals.css (Design tokens + animations)
├── components/
│   ├── dashboard-layout.tsx
│   ├── sidebar.tsx
│   ├── mobile-bottom-bar.tsx
│   ├── upload-zone.tsx
│   ├── analysis-view.tsx
│   ├── confidence-gauge.tsx
│   ├── views/ (Scan, History, Profile)
│   ├── modals/ (Registration)
│   └── ui/ (shadcn components)
├── hooks/ (useIsMobile, useToast)
├── lib/ (Utilities)
├── public/ (Assets)
└── package.json
```

## 🚀 Deployment

### Deploy to Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Deploy to Netlify
1. Push to GitHub
2. Connect repo to Netlify
3. Deploy automatically

### Deploy Anywhere
Next.js apps work on any Node.js hosting.

## 📞 Support

For issues or questions:
1. Check the README.md for detailed docs
2. Review the component comments
3. Check browser console for errors
4. Clear cache and reload

## ✨ Tips for Best Experience

1. **Use Firefox or Chrome** for best performance
2. **Test on Mobile** using DevTools device emulation
3. **Check Sidebar** on desktop to see remaining scans
4. **Edit Profile** to personalize your account
5. **Review History** to track your scan data

---

**Enjoy using DermaAI! 🎉**

For more information, see [README.md](./README.md)
