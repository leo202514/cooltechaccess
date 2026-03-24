# **Cool Tech Credential Manager**

A secure, internal web application designed for managing sensitive credentials across various Organizational Units (OUs) and Divisions. Built with the MERN stack, this tool ensures that access to server, WordPress, and financial credentials is "airtight" and restricted based on user roles and specific department assignments.

## **🚀 Key Features**

- **Airtight Authentication**: Secure user registration and login powered by **JSON Web Tokens (JWT)** and **bcrypt** password hashing.
- **Role-Based Access Control (RBAC)**: Supports **Admin** and **Normal** roles to govern system permissions.
- **Granular Access Management**: Admins can search for employees and manage access to multiple divisions via a consolidated dropdown interface.
- **Organizational Hierarchy**: Data is structured into **Organizational Units** (e.g., News Management, Hardware Reviews) and specific **Divisions**.
- **Credential Repository**: Each division maintains its own searchable repository for site names, usernames, and passwords.
- **Modern UI**: A responsive, professional dashboard with real-time search filtering and a "Cool Tech" aesthetic.

## **🛠️ Tech Stack**

- **Frontend**: React, Vite, Axios, React-Toastify.
- **Backend**: Node.js, Express.
- **Database**: MongoDB (Mongoose ODM).
- **Security**: JWT for session management, Bcrypt for hashing.

## **📋 Installation & Setup**

### **1\. Clone the Repository**

Bash

git clone \<https://github.com/leo202514/cooltechaccess\>  
cd cool-tech-credential-manager

### **2\. Backend Setup**

Navigate to the server directory and install dependencies:

Bash

npm install

Create a .env file in the root directory and add your credentials:

Code snippet

MONGO_URI=mongodb://127.0.0.1:27017/cooltech_creds  
JWT_SECRET=your_super_secret_key_here  
PORT=5000

### **3\. Frontend Setup**

Navigate to the client directory and install dependencies:

Bash

npm install

### **4\. Run the Application**

Start the backend server:

Bash

\# In the server directory  
node server.js

Start the frontend development server:

Bash

\# In the client directory  
npm run dev

## **🔐 Security Best Practices**

- **Never** commit the .env file to version control. It is included in the .gitignore to prevent leaking the JWT_SECRET or database URI.
- The JWT_SECRET should be a long, random string in production environments.
- Use git rm \--cached .env if the environment file was accidentally tracked previously.

## **📂 Project Structure**

- /models: Mongoose schemas for Users, OUs, and Divisions.
- /middleware: Auth middleware for token verification and admin checks.
- /src/components: React components including UserManagement and CredentialTable.
- index.css: Global styles and layout configurations.

## **⚖️ License**

Internal Use Only \- Cool Tech Ltd.
