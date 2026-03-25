# TerraShop

TerraShop is a specialized web store dedicated to terrariums. It offers an engaging user experience with educational content about terrariums, a robust product shop with filtering capabilities, and an innovative terrarium customization tool.

## Overview

TerraShop is built using modern web technologies and consists of two primary components: the frontend and the backend.

### Architecture and Technologies
- **Frontend**: 
  - Implemented with ReactJS and Vite for rapid development.
  - Utilizes `shadcn-ui` component library and Tailwind CSS for styling.
  - Managed client-side routing with `react-router-dom`.
  - Runs on port 5173.

- **Backend**:
  - Developed using ExpressJS to provide a robust REST API.
  - Integrates with MongoDB through Mongoose for database management.
  - Implements token-based authentication using JWTs.
  - Runs on port 3000.

### Project Structure
- **client/**:
  - Contains the ReactJS application, structured with pages and components.
  - Uses Tailwind CSS for responsive and modern design.
  - API interactions reside in the `client/src/api` folder.
  
- **server/**:
  - Houses the ExpressJS server and all related API routes.
  - Connects to MongoDB using Mongoose.
  - Manages authentication, user logic, product management, and customizer functionalities.

## Features

### Homepage
- **Purpose**: Educates users on terrariums and showcases the business.
- **Sections**: Hero images, Terrarium education, Featured products, Unique selling points, Customer testimonials, and Contact information.
- **Interactions**: Smooth navigation, carousel features, hover effects, and call-to-action buttons (e.g., "Shop Now").

### Shop Page
- **Purpose**: Explore and purchase terrarium products.
- **Features**: Product grid, filtering options (price, size, type, difficulty), search functionality, real-time filtering, pagination/infinite scroll, and shopping cart integration.
- **Interactions**: Product details, adding to cart, sorting options, and real-time feedback.

### Terrarium Customizer
- **Purpose**: Design and create custom terrariums interactively.
- **Customizable Elements**: Grass type, substrate, small and large plants, rocks.
- **Interactions**: Real-time updates, adjustable components, price calculation, saving designs, and social sharing.

## Getting started

### Requirements

To run TerraShop, ensure the following technologies are installed on your computer:
- [Node.js](https://nodejs.org/) (version 14.x or higher)
- [npm](https://www.npmjs.com/get-npm)

### Quickstart

Follow these steps to set up and run the project:

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/terrashop.git
   cd terrashop
   ```

2. **Install dependencies**:
   In the root folder, run:
   ```bash
   npm install
   ```

3. **Run the project**:
   Start both the frontend and backend concurrently:
   ```bash
   npm run start
   ```

4. **Access the application**:
   - Frontend: Open your browser and go to `http://localhost:5173`.
   - Backend: The server runs on `http://localhost:3000`.

### License

This project is proprietary.  
Copyright (c) 2024.
