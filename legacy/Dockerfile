# Χρησιμοποιούμε το επίσημο Node.js image
FROM node:18-alpine 

# Ορίζουμε το working directory
WORKDIR /app

# Αντιγράφουμε το package.json και package-lock.json
COPY package.json package-lock.json ./

# Κάνουμε install τα dependencies
RUN npm install 

# Αντιγράφουμε όλα τα αρχεία της εφαρμογής
COPY . .

# Χτίζουμε το React app
RUN npm run build

# Χρησιμοποιούμε ένα μικρό Nginx server για να σερβίρει το frontend
FROM nginx:stable-alpine
COPY --from=0 /app/build /usr/share/nginx/html

# Εκθέτουμε το port 80
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
