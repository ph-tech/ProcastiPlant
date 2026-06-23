# ProcrastiPlant 🌱

**ProcrastiPlant** is a web application designed to help you build better habits and overcome procrastination. It gamifies your daily tasks by tying your productivity to the health and growth of a virtual plant. If you complete your tasks, your plant thrives; if you skip them, it wilts.

## Features

*   **Task Management**: Add, complete, and skip your daily tasks.
*   **Virtual Plant Companion**: Watch your plant grow from a seed to a full tree as you gain XP from completing tasks.
*   **Account System**: Secure user authentication with persistent sessions.
*   **Beautiful UI**: A modern, responsive interface using glassmorphism design.

## Tech Stack

*   **Frontend**: HTML5, Vanilla CSS, Vanilla JavaScript
*   **Backend**: Node.js, Express.js
*   **Database**: SQLite (using `connect-sqlite3` for persistent sessions)
*   **Security**: Helmet, bcrypt for password hashing

## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing.

### Prerequisites

You will need **Node.js** and **npm** installed on your machine.
*   [Download Node.js](https://nodejs.org/)

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/ph-tech/ProcastiPlant.git
    cd ProcastiPlant
    ```

2.  Install the dependencies:
    ```bash
    npm install
    ```

3.  Create an environment variables file:
    *   Copy the `.env.example` file and rename it to `.env`.
    *   Update the `SESSION_SECRET` with a secure string.
    ```bash
    cp .env.example .env
    ```

4.  Start the server:
    ```bash
    node server.js
    ```

5.  Open your browser and navigate to:
    ```
    http://localhost:3000
    ```

## Project Structure

```text
/ProcastiPlant
├── .env                # Environment variables (create this)
├── server.js           # Main entry point for the backend
├── database.js         # SQLite Database connection and schema
├── middleware/
│   └── auth.js         # Authentication protection middleware
├── routes/
│   ├── auth.js         # Login, Signup, Logout endpoints
│   ├── plant.js        # Plant status endpoints
│   └── tasks.js        # Task CRUD endpoints
├── index.html          # Landing page
├── login.html          # Authentication page
├── adopt.html          # Main application dashboard
├── style.css           # Global styles
└── script.js           # Frontend logic
```

## Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/ph-tech/ProcastiPlant/issues).

## License

This project is open-source and available under the MIT License.
