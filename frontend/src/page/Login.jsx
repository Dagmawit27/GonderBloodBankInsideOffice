import { useState } from "react";
import { log } from '../api';
import { useNavigate } from "react-router-dom";
import './Login.css';

export default function Login(){
  const [formData, setFormData] = useState({
    username: "",
    password: ""
  });
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();
  const handleChange = (e)=>{
    //e.preventDefault();
    //const {name, value}= e.target;
    console.log(e.target.name, e.target.value);
    setFormData({ 
      ...formData,  
      [e.target.name]: e.target.value
    });
  }

  const handleSubmit = async (e)=>{
    e.preventDefault();
   // navigate('/admin-dashboard');
   console.log(formData);
   const data = await log(formData);
   if (data.success) {
    localStorage.setItem("token", data.token);

    const payload = JSON.parse(
      atob(data.token.split(".")[1])
    );

    if (payload.role === "admin") {
      navigate("/admin/dashboard");
    } else if (payload.role === "nurse") {
      navigate("/nurse/dashboard");
    } else if (payload.role === "reception") {
      navigate("/reception/dashboard");
    } else {
      navigate("/");
    }
   } else {
     setMsg(data.message);
   }
  }
  return(
    <div id= "loginPage">
      <div className="login-container">
        <div className="login-form">
          <div className="login-titles">
            <h1 className="login-title">Login</h1>
            <p>{msg}</p>
          </div>          
          <form onSubmit={handleSubmit} className="login-form-container">
            <div className="login-formGroup">
              <input type="text" placeholder="Username" onChange={handleChange} value={formData.username} name="username" />
            </div>
            <div className="login-formGroup">
              <input type="password" placeholder="Password" onChange={handleChange} value={formData.password} name="password" />
            </div>
            <button type="submit" className="login-button">Login</button>
          </form>
        </div>
      </div>
    </div>
  )
}