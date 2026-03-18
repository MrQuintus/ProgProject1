#!/bin/bash

echo "Compiling Offline Feedback Collector..."
cd "$(dirname "$0")"

# Compile Java files
javac feedback/*.java

# Run the server
if [ $? -eq 0 ]; then
    echo ""
    echo "Starting Feedback Collector Server..."
    echo "Open http://localhost:8081 in your browser"
    echo ""
    java feedback.FeedbackManager
else
    echo "Compilation failed!"
fi
