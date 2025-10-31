#!/bin/bash

echo "🚀 Starting E-Commerce Microservices..."
echo ""

# Kill any existing node processes
echo "Stopping existing services..."
taskkill //F //IM node.exe 2>/dev/null || true
sleep 2

# Check if Docker services are running
echo "Checking Docker services..."
if ! docker ps | grep -q "kafka"; then
    echo "❌ Kafka is not running. Please run: docker-compose up -d zookeeper kafka order-db payment-db stock-db"
    exit 1
fi

if ! docker ps | grep -q "order-db"; then
    echo "❌ Databases are not running. Please run: docker-compose up -d zookeeper kafka order-db payment-db stock-db"
    exit 1
fi

echo "✓ Docker services are running"
echo ""

# Test database connections
echo "Testing database connections..."
node -e "const pg = require('pg'); const client = new pg.Client({host:'localhost',port:5432,user:'postgres',password:'',database:'order_db'}); client.connect().then(()=>{console.log('✓ Order DB'); return client.end();}).catch(e=>console.error('✗ Order DB:',e.message));"
node -e "const pg = require('pg'); const client = new pg.Client({host:'localhost',port:5433,user:'postgres',password:'',database:'payment_db'}); client.connect().then(()=>{console.log('✓ Payment DB'); return client.end();}).catch(e=>console.error('✗ Payment DB:',e.message));"
node -e "const pg = require('pg'); const client = new pg.Client({host:'localhost',port:5434,user:'postgres',password:'',database:'stock_db'}); client.connect().then(()=>{console.log('✓ Stock DB'); return client.end();}).catch(e=>console.error('✗ Stock DB:',e.message));"

echo ""
echo "Starting microservices..."
npm run dev
