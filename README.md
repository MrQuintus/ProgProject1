# Offline Feedback Collector

A lightweight, offline-capable feedback collection system designed for events, kiosks, and locations without internet connectivity.

## Features

✅ **Submit Feedback** - Simple form to collect name, rating (1-5 stars), and comments
✅ **View Responses** - Browse all submitted feedback in an easy-to-read list
✅ **Statistics** - View average rating, rating distribution, and satisfaction charts
✅ **Export Data** - Download all feedback as a text file (feedback.txt) in standardized format
✅ **Offline Functionality** - Works completely offline or with optional backend
✅ **Persistent Storage** - Data saved locally in browser storage
✅ **Responsive Design** - Works on desktop, tablet, and mobile devices
✅ **Menu-Based UI** - Intuitive navigation with sidebar menu

## Use Cases

- **Events & Conferences** - Collect attendee feedback in real-time
- **Retail Kiosks** - Gather customer satisfaction data at points of service
- **Entertainment Venues** - Quick feedback collection at ticket booths
- **Service Locations** - Survey customers without internet dependency
- **Offline Events** - Operate independently of network connectivity

## System Requirements

- Any modern web browser (Chrome, Firefox, Safari, Edge)
- Optional: Java 8+ for backend server

## Quick Start

### Option 1: No Backend Required (Recommended for Testing)

1. Open `index.html` directly in your web browser
2. The application will load with sample feedback data
3. Start submitting feedback immediately!

### Option 2: With Java Backend

1. **Windows:**
   ```bash
   run.bat
   ```
   Then open http://localhost:8081 in your browser

2. **Mac/Linux:**
   ```bash
   chmod +x run.sh
   ./run.sh
   ```
   Then open http://localhost:8081 in your browser

3. **Manual Compilation:**
   ```bash
   javac feedback/*.java
   java feedback.FeedbackManager
   ```

## Application Structure

```
FeedbackCollector/
├── index.html              # Main HTML interface
├── style.css              # Responsive styling
├── app.js                 # Frontend logic with mock API
├── run.bat                # Windows launcher
├── run.sh                 # Mac/Linux launcher
├── feedback/
│   ├── Feedback.java      # Feedback data model
│   └── FeedbackManager.java # HTTP server & API
└── README.md              # This file
```

## API Endpoints

The backend server exposes these REST endpoints:

- `GET /api/feedback` - Retrieve all feedback entries
- `POST /api/feedback` - Submit new feedback
  - Body: `{"name":"string","rating":1-5,"comment":"string"}`
- `DELETE /api/feedback/{id}` - Delete specific feedback
- `GET /api/statistics` - Get aggregated statistics

## Data Format

Feedback is stored in multiple formats:

### feedback.txt (Standard Export)
```
Name: John Doe
Rating: 5
Comment: Excellent service!
---
Name: Jane Smith
Rating: 4
Comment: Good but could improve response time
---
```

### Internal JSON Format
```json
[
  {"id":1,"name":"John Doe","rating":5,"comment":"Excellent service!","timestamp":1710806400000},
  {"id":2,"name":"Jane Smith","rating":4,"comment":"Good but could improve","timestamp":1710892800000}
]
```

## Pages & Features

### 📊 Dashboard
- Overview statistics: Total feedback, average rating, 5-star count, low ratings
- Recent feedback entries with quick delete
- Real-time updates

### ✍️ Submit Feedback
- Clean form interface
- Visual star rating selector (1-5)
- Text area for detailed comments
- Instant feedback confirmation

### 👁️ View Responses
- Complete list of all feedback entries
- Sorted chronologically (newest first)
- Delete individual responses
- Export all responses as text file

### 📈 Statistics
- Average rating calculation
- Rating distribution display
- Satisfaction chart with visual bars
- High/low rating tracking
- Percentage breakdown by rating level

### ❓ Help & Guide
- Usage instructions
- Rating scale explanation
- Data storage information
- Tips for optimal usage

## Storage & Persistence

Data is automatically saved to:
1. **Browser localStorage** - Persists across browser sessions
2. **feedback_data.json** - Server-side JSON backup (when using Java backend)
3. **feedback.txt** - Exportable text format for external storage

## Offline Operation

The application works completely offline with mock data:
- Sample feedback pre-loaded for demonstration
- All operations stored in browser localStorage
- No internet connection required
- Data exports available as text files

## Future Enhancements

- ☁️ **Cloud Upload** - Sync data to cloud storage
- 📊 **Analytics Dashboard** - Advanced data visualization
- 📧 **Email Export** - Send feedback reports via email
- 🔐 **Authentication** - Multi-user management
- 📱 **Mobile App** - Native mobile application
- 🌍 **Multi-Language** - Internationalization support

## Troubleshooting

**Issue: Page not loading**
- Solution: Check that index.html is opened directly or served via the Java backend

**Issue: Feedback not saving**
- Solution: Clear browser localStorage and refresh
- `localStorage.clear()` in browser console

**Issue: Can't delete feedback**
- Solution: Try refreshing the page and try again

**Issue: Statistics not calculating**
- Solution: Ensure you have at least 1 feedback entry

## Reset Application

To start fresh with clean data:

```javascript
// In browser console:
localStorage.removeItem('feedbackCollector_mockData');
location.reload();
```

## File Operations

### Export Feedback
1. Navigate to "View Responses"
2. Click "📥 Export as TXT" button
3. Save as `feedback.txt` to your computer

### Import Old Data
Currently, import is manual. You can:
1. Copy feedback.txt data
2. Manually re-enter entries using the Submit form

## Technology Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Backend (Optional):** Java 8+, HttpServer API
- **Storage:** Browser localStorage, JSON files
- **Architecture:** Client-side mock API with optional backend

## Performance

- Fast response times (simulated delays for realistic feel)
- Handles hundreds of feedback entries smoothly
- Responsive design with smooth animations
- Optimized for mobile devices

## License

This project is provided as-is for educational and commercial use.

## Version

**v1.0.0** - Initial Release
- ✅ Offline feedback submission
- ✅ Response viewing and management
- ✅ Statistical analysis
- ✅ Data export functionality
- ✅ Responsive design
- ✅ Mock API implementation

---

**Created:** March 2026  
**Status:** Fully Functional
