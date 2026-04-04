import api from "../services/api";

export const testBackendConnection = async () => {
  console.log("🔍 Testing backend connection...");
  
  try {
    // Test 1: Basic API connection
    const test1 = await fetch("http://localhost:5000/");
    const text = await test1.text();
    console.log("✅ Test 1 - Basic connection:", text);
    
    // Test 2: API endpoint
    const test2 = await fetch("http://localhost:5000/api/tourist/test");
    const data = await test2.json();
    console.log("✅ Test 2 - API endpoint:", data);
    
    return { success: true, message: "Backend is running!" };
  } catch (error) {
    console.error("❌ Connection failed:", error);
    return { success: false, error: error.message };
  }
};