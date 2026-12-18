import { useState } from "react";
import { MapPin, Phone, Mail, Send } from "lucide-react";
export default function Contact() {
  const [form,setForm] = useState({name:"",email:"",phone:"",message:""});
  const [sent,setSent] = useState(false);
  const update=e=>setForm({...form,[e.target.name]:e.target.value});
  const submit=e=>{e.preventDefault();const body=encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone}\n\nRequirement: ${form.message}`);window.location.href=`mailto:YOUR_EMAIL@example.com?subject=JRE Product Enquiry&body=${body}`;setSent(true);};
  return <main className="page container"><div className="page-heading"><span className="eyebrow">GET IN TOUCH</span><h1>Contact our team</h1><p>Tell us what you need. We will be happy to discuss your requirement.</p></div>
    <div className="contact-layout"><div className="contact-info"><h2>Let's talk business.</h2><p>Use the details below after replacing them with your verified business contact information.</p><div><MapPin/><span><b>Location</b><small>Amravati, Maharashtra, India</small></span></div><div><Phone/><span><b>Phone</b><small>Add your official phone number</small></span></div><div><Mail/><span><b>Email</b><small>Add your official email address</small></span></div></div>
      <form className="contact-form" onSubmit={submit}><label>Your name<input required name="name" value={form.name} onChange={update} placeholder="Enter your name"/></label><label>Email address<input required type="email" name="email" value={form.email} onChange={update} placeholder="you@example.com"/></label><label>Phone number<input name="phone" value={form.phone} onChange={update} placeholder="Enter phone number"/></label><label>Your requirement<textarea required rows="5" name="message" value={form.message} onChange={update} placeholder="Tell us which product you need..."/></label><button className="btn btn-primary" type="submit"><Send size={17}/> Submit enquiry</button>{sent&&<small className="form-note">Your email app should open with the enquiry. Configure the business email in Contact.jsx.</small>}</form>
    </div>
  </main>;
}