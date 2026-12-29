import { useRef, useState } from 'react';
import { emptyMessage, sendContactMessage } from '@/models/contactMessage';

/** Contact form state and submission. `status` is idle | sending | success | error. */
export function useContactViewModel() {
  // Blocks double-submit before React re-renders disabled=true
  const sendingRef = useRef(false);
  const [status, setStatus] = useState('idle');
  const [formData, setFormData] = useState(emptyMessage);

  const handleChange = (e) => {
    const { id, value, type, checked } = e.target;
    setStatus('idle');
    setFormData((prev) => ({
      ...prev,
      [id]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Ignore further submits while one is in flight (FR-012)
    if (sendingRef.current) return;

    if (!formData.permission) {
      alert('Please accept the contact permission checkbox.');
      return;
    }

    sendingRef.current = true;
    setStatus('sending');

    try {
      await sendContactMessage(formData);
      setStatus('success');
      setFormData(emptyMessage);
    } catch (err) {
      console.error('EmailJS error:', err);
      setStatus('error');
    } finally {
      sendingRef.current = false;
    }
  };

  return { status, formData, handleChange, handleSubmit };
}
