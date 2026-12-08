import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { API_URL, getToken, removeToken } from '../utils/auth';

export default function Dashboard() {
    const navigate = useNavigate();
    const [form, setForm] = useState({
        name: '',
        email: '',
        dob: '',
        phone: '',
        address: '',
    });
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            const res = await fetch(`${API_URL}/profile`, {
                headers: { Authorization: `Bearer ${getToken()}` },
            });

            if (res.status === 401) {
                removeToken();
                navigate('/login');
                return;
            }

            const data = await res.json();
            const u = data.user;
            setForm({
                name: u.name || '',
                email: u.email || '',
                dob: u.dob || '',
                phone: u.phone || '',
                address: u.address || '',
            });
            setImagePreview(u.profile_image_url || null);
        };

        fetchProfile();
    }, [navigate]);

    const handleUpdate = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');

        const formData = new FormData();
        formData.append('name', form.name);
        formData.append('email', form.email);
        formData.append('dob', form.dob);
        formData.append('phone', form.phone);
        formData.append('address', form.address);
        if (imageFile) {
            formData.append('profile_image', imageFile);
        }

        const res = await fetch(`${API_URL}/profile/update`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${getToken()}`,
                // IMPORTANT: Do NOT set Content-Type manually for FormData!
            },
            body: formData,
        });

        const data = await res.json();
        if (!res.ok) {
            setError(data.message || 'Update failed');
            return;
        }

        setImagePreview(data.user.profile_image_url || imagePreview);
        setImageFile(null);
        setMessage('Profile updated successfully!');
    };

    const handleLogout = async () => {
        await fetch(`${API_URL}/auth/logout`, {
            method: 'POST',
            headers: { Authorization: `Bearer ${getToken()}` },
        });
        removeToken();
        navigate('/login');
    };

    return (
        <div style={{ maxWidth: 500, margin: '40px auto', fontFamily: 'sans-serif' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>Dashboard - Profile</h2>
                <button onClick={handleLogout}>Logout</button>
            </div>

            {message && <p style={{ color: 'green' }}>{message}</p>}
            {error && <p style={{ color: 'red' }}>{error}</p>}

            {imagePreview && (
                <img
                    src={imagePreview}
                    alt="Profile"
                    style={{ width: 100, height: 100, objectFit: 'cover', borderRadius: '50%', marginBottom: 15 }}
                />
            )}

            <form onSubmit={handleUpdate}>
                <div style={{ marginBottom: 12 }}>
                    <label>Name</label><br />
                    <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required style={{ width: '100%', padding: 8 }} />
                </div>
                <div style={{ marginBottom: 12 }}>
                    <label>Email</label><br />
                    <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required style={{ width: '100%', padding: 8 }} />
                </div>
                <div style={{ marginBottom: 12 }}>
                    <label>Date of Birth</label><br />
                    <input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} style={{ width: '100%', padding: 8 }} />
                </div>
                <div style={{ marginBottom: 12 }}>
                    <label>Mobile Number</label><br />
                    <input type="text" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} style={{ width: '100%', padding: 8 }} />
                </div>
                <div style={{ marginBottom: 12 }}>
                    <label>Address</label><br />
                    <textarea rows="3" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} style={{ width: '100%', padding: 8 }} />
                </div>
                <div style={{ marginBottom: 12 }}>
                    <label>Profile Image</label><br />
                    <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
                </div>
                <button type="submit" style={{ padding: '8px 16px' }}>Update Profile</button>
            </form>
        </div>
    );
}