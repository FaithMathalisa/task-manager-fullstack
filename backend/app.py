from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

tasks = []
task_id = 1

@app.route("/")
def home():
    return "Task Manager API is running"

@app.route("/tasks", methods=["GET"])
def get_tasks():
    return jsonify(tasks)

@app.route("/tasks", methods=["POST"])
def add_task():
    global task_id
    data = request.json

    task = {
        "id": task_id,
        "title": data["title"],
        "status": data["status"],      # High / Normal
        "category": data.get("category", ""),
        "deadline": data.get("deadline", ""),
        "done": False,
        "deleted": False
    }

    tasks.append(task)
    task_id += 1
    return jsonify(task), 201

@app.route("/tasks/<int:id>", methods=["PUT"])
def toggle_done(id):
    for task in tasks:
        if task["id"] == id:
            task["done"] = not task["done"]
            break
    return "", 204

@app.route("/tasks/<int:id>", methods=["DELETE"])
def soft_delete(id):
    for task in tasks:
        if task["id"] == id:
            task["deleted"] = True
            break
    return "", 204

if __name__ == "__main__":
    app.run(debug=True)

