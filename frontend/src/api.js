const BASE_URL = "http://localhost:4000";

export const log = async(FormData) =>{
  const response = await fetch(`${BASE_URL}/api/auth/EmpLogin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json'},
    body: JSON.stringify(FormData)
  }); 

  return response.json();
}
