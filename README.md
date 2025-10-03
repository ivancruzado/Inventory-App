# 📦 Inventory App

Aplicación demo de inventario construida con **Node.js**, **Express** y **MySQL**.  

---

## ✅ Requisitos previos

- [Node.js](https://nodejs.org/) v18 o superior  
- [MySQL](https://dev.mysql.com/downloads/) 8.x o superior  
- Git instalado

---

## ⚙️ Instalación paso a paso

1. **Clonar el repositorio**
   git clone <https://github.com/ivancruzado/Inventory-App.git>
   cd inventory

2. **Instalar dependencias**

    npm install

3. **Levantar MySQL usando Docker**

    docker run --name inventory-mysql -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=inventory_demo -p 3306:3306 -d mysql:8

4. **Configurar variables de entorno**

    $env:DB_HOST="localhost"
    $env:DB_USER="root"
    $env:DB_PASS="root"
    $env:DB_NAME="inventory_demo"
    
5. **Iniciar aplicacion**

    npm start

Se puede acceder mediante el puerto 80 http://localhost:80

