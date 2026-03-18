package feedback;

public class Feedback {
    private int id;
    private String name;
    private int rating; // 1-5
    private String comment;
    private long timestamp;

    public Feedback(int id, String name, int rating, String comment) {
        this.id = id;
        this.name = name;
        this.rating = Math.max(1, Math.min(5, rating)); // Ensure 1-5 range
        this.comment = comment;
        this.timestamp = System.currentTimeMillis();
    }

    // Getters
    public int getId() { return id; }
    public String getName() { return name; }
    public int getRating() { return rating; }
    public String getComment() { return comment; }
    public long getTimestamp() { return timestamp; }

    // Convert to file format (feedback.txt)
    public String toFileFormat() {
        return String.format("Name: %s\nRating: %d\nComment: %s\n---\n", name, rating, comment);
    }

    // Convert to JSON
    public String toJSON() {
        return String.format("{\"id\":%d,\"name\":\"%s\",\"rating\":%d,\"comment\":\"%s\",\"timestamp\":%d}",
                id, escapeJSON(name), rating, escapeJSON(comment), timestamp);
    }

    private static String escapeJSON(String str) {
        if (str == null) return "";
        return str.replace("\\", "\\\\")
                  .replace("\"", "\\\"")
                  .replace("\n", "\\n")
                  .replace("\r", "\\r");
    }
}
