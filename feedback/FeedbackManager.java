package feedback;

import com.sun.net.httpserver.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.stream.*;

public class FeedbackManager {
    private static final int PORT = 8081;
    private static final String FEEDBACK_FILE = "feedback.txt";
    private static final String DATA_FILE = "feedback_data.json";
    private List<Feedback> feedbackList = new ArrayList<>();
    private int nextId = 1;

    public static void main(String[] args) throws IOException {
        new FeedbackManager().start();
    }

    public void start() throws IOException {
        HttpServer server = HttpServer.create(new java.net.InetSocketAddress(PORT), 0);

        // Static file serving
        server.createContext("/", this::handleStatic);

        // API endpoints
        server.createContext("/api/feedback", this::handleFeedback);
        server.createContext("/api/feedback/", this::handleFeedbackById);
        server.createContext("/api/statistics", this::handleStatistics);

        server.setExecutor(null);
        server.start();

        loadFeedback();

        System.out.println("╔════════════════════════════════════════╗");
        System.out.println("║  Offline Feedback Collector Active     ║");
        System.out.println("║  http://localhost:" + PORT + "                  ║");
        System.out.println("╚════════════════════════════════════════╝");
        System.out.println("\nAPI Endpoints:");
        System.out.println("  GET  /api/feedback           - Get all feedback");
        System.out.println("  POST /api/feedback           - Submit new feedback");
        System.out.println("  GET  /api/statistics         - Get statistics");
        System.out.println("\nOpen index.html in your browser to access the application.");
    }

    private void handleStatic(HttpExchange exchange) throws IOException {
        String path = exchange.getRequestURI().getPath();
        if (path.equals("/")) path = "/index.html";

        try {
            String filePath = path.substring(1);
            byte[] fileBytes = Files.readAllBytes(Paths.get(filePath));

            String contentType = getContentType(filePath);
            exchange.getResponseHeaders().set("Content-Type", contentType);
            exchange.sendResponseHeaders(200, fileBytes.length);

            OutputStream os = exchange.getResponseBody();
            os.write(fileBytes);
            os.close();
        } catch (FileNotFoundException e) {
            sendError(exchange, 404, "File not found");
        }
    }

    private void handleFeedback(HttpExchange exchange) throws IOException {
        if ("GET".equals(exchange.getRequestMethod())) {
            handleGetAllFeedback(exchange);
        } else if ("POST".equals(exchange.getRequestMethod())) {
            handleSubmitFeedback(exchange);
        } else {
            sendError(exchange, 405, "Method not allowed");
        }
    }

    private void handleFeedbackById(HttpExchange exchange) throws IOException {
        String path = exchange.getRequestURI().getPath();
        String[] parts = path.split("/");
        if (parts.length >= 4) {
            try {
                int id = Integer.parseInt(parts[3]);
                if ("DELETE".equals(exchange.getRequestMethod())) {
                    handleDeleteFeedback(exchange, id);
                    return;
                }
            } catch (NumberFormatException ignored) {}
        }
        sendError(exchange, 404, "Not found");
    }

    private void handleGetAllFeedback(HttpExchange exchange) throws IOException {
        String json = "[" + feedbackList.stream()
                .map(Feedback::toJSON)
                .collect(Collectors.joining(",")) + "]";

        exchange.getResponseHeaders().set("Content-Type", "application/json");
        sendResponse(exchange, 200, json);
    }

    private void handleSubmitFeedback(HttpExchange exchange) throws IOException {
        try {
            String body = readRequestBody(exchange);
            
            // Parse JSON manually
            String name = extractField(body, "name");
            String ratingStr = extractField(body, "rating");
            String comment = extractField(body, "comment");

            if (name == null || name.trim().isEmpty() || ratingStr == null || comment == null) {
                sendError(exchange, 400, "Missing required fields");
                return;
            }

            int rating = Integer.parseInt(ratingStr);
            Feedback feedback = new Feedback(nextId++, name, rating, comment);
            feedbackList.add(feedback);
            saveFeedback();

            String response = "{\"success\":true,\"id\":" + feedback.getId() + "}";
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            sendResponse(exchange, 201, response);
        } catch (Exception e) {
            sendError(exchange, 400, "Invalid request: " + e.getMessage());
        }
    }

    private String readRequestBody(HttpExchange exchange) throws IOException {
        InputStream is = exchange.getRequestBody();
        ByteArrayOutputStream result = new ByteArrayOutputStream();
        byte[] buffer = new byte[1024];
        int length;
        while ((length = is.read(buffer)) != -1) {
            result.write(buffer, 0, length);
        }
        return result.toString(StandardCharsets.UTF_8.name());
    }

    private void handleDeleteFeedback(HttpExchange exchange, int id) throws IOException {
        boolean removed = feedbackList.removeIf(f -> f.getId() == id);
        if (removed) {
            saveFeedback();
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            sendResponse(exchange, 200, "{\"success\":true}");
        } else {
            sendError(exchange, 404, "Feedback not found");
        }
    }

    private void handleStatistics(HttpExchange exchange) throws IOException {
        if (feedbackList.isEmpty()) {
            exchange.getResponseHeaders().set("Content-Type", "application/json");
            sendResponse(exchange, 200, "{\"total\":0,\"averageRating\":0,\"distribution\":{}}");
            return;
        }

        double average = feedbackList.stream().mapToInt(Feedback::getRating).average().orElse(0);
        Map<Integer, Integer> distribution = new TreeMap<>();
        for (int i = 1; i <= 5; i++) {
            final int rating = i;
            distribution.put(i, (int) feedbackList.stream().filter(f -> f.getRating() == rating).count());
        }

        String distJson = distribution.entrySet().stream()
                .map(e -> "\"" + e.getKey() + "\":" + e.getValue())
                .collect(Collectors.joining(","));

        String json = String.format("{\"total\":%d,\"averageRating\":%.2f,\"distribution\":{%s}}",
                feedbackList.size(), average, distJson);

        exchange.getResponseHeaders().set("Content-Type", "application/json");
        sendResponse(exchange, 200, json);
    }

    private void saveFeedback() {
        try {
            // Save as feedback.txt format
            StringBuilder sb = new StringBuilder();
            for (Feedback f : feedbackList) {
                sb.append(f.toFileFormat());
            }
            Files.write(Paths.get(FEEDBACK_FILE), sb.toString().getBytes());

            // Also save as JSON for easier parsing
            String json = "[" + feedbackList.stream()
                    .map(Feedback::toJSON)
                    .collect(Collectors.joining(",")) + "]";
            Files.write(Paths.get(DATA_FILE), json.getBytes());

            System.out.println("✓ Feedback saved to " + FEEDBACK_FILE);
        } catch (IOException e) {
            System.err.println("Error saving feedback: " + e.getMessage());
        }
    }

    private void loadFeedback() {
        try {
            if (Files.exists(Paths.get(DATA_FILE))) {
                String json = new String(Files.readAllBytes(Paths.get(DATA_FILE)));
                feedbackList = parseJSON(json);
                nextId = feedbackList.stream().mapToInt(Feedback::getId).max().orElse(0) + 1;
                System.out.println("✓ Loaded " + feedbackList.size() + " feedback entries");
            }
        } catch (IOException e) {
            System.out.println("Starting with empty feedback list");
        }
    }

    private List<Feedback> parseJSON(String json) {
        List<Feedback> list = new ArrayList<>();
        // Simple JSON parsing
        json = json.replace("[", "").replace("]", "");
        String[] entries = json.split("},");
        for (String entry : entries) {
            try {
                int id = Integer.parseInt(extractJSONField(entry, "id"));
                String name = extractJSONField(entry, "name");
                int rating = Integer.parseInt(extractJSONField(entry, "rating"));
                String comment = extractJSONField(entry, "comment");
                list.add(new Feedback(id, name, rating, comment));
            } catch (Exception e) {
                // Skip malformed entries
            }
        }
        return list;
    }

    private String extractField(String json, String field) {
        String pattern = "\"" + field + "\":\"";
        int start = json.indexOf(pattern);
        if (start == -1) return null;
        start += pattern.length();
        int end = json.indexOf("\"", start);
        if (end == -1) return null;
        return json.substring(start, end).replace("\\n", "\n").replace("\\\"", "\"");
    }

    private String extractJSONField(String json, String field) {
        String pattern = "\"" + field + "\":";
        int start = json.indexOf(pattern);
        if (start == -1) return null;
        start += pattern.length();

        if (json.charAt(start) == '\"') {
            start++;
            int end = json.indexOf("\"", start);
            return json.substring(start, end).replace("\\n", "\n").replace("\\\"", "\"");
        } else {
            int end = json.indexOf(",", start);
            if (end == -1) end = json.indexOf("}", start);
            if (end == -1) end = json.length();
            return json.substring(start, end).trim();
        }
    }

    private void sendResponse(HttpExchange exchange, int code, String body) throws IOException {
        byte[] responseBytes = body.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(code, responseBytes.length);
        OutputStream os = exchange.getResponseBody();
        os.write(responseBytes);
        os.close();
    }

    private void sendError(HttpExchange exchange, int code, String message) throws IOException {
        String json = "{\"error\":\"" + message + "\"}";
        exchange.getResponseHeaders().set("Content-Type", "application/json");
        sendResponse(exchange, code, json);
    }

    private String getContentType(String filePath) {
        if (filePath.endsWith(".html")) return "text/html";
        if (filePath.endsWith(".css")) return "text/css";
        if (filePath.endsWith(".js")) return "application/javascript";
        if (filePath.endsWith(".json")) return "application/json";
        if (filePath.endsWith(".txt")) return "text/plain";
        return "application/octet-stream";
    }
}
