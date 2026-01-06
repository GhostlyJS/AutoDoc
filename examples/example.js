/**
 * Example React Component
 * This file demonstrates how the documentation generator works
 */

import React, { useState, useCallback } from 'react';

/**
 * Counter component for demonstration
 * @param {Object} props - Component props
 * @param {number} props.initialValue - Initial counter value
 * @param {Function} props.onChange - Callback when counter changes
 * @returns {JSX.Element} Counter component
 */
export const Counter = ({ initialValue = 0, onChange }) => {
  const [count, setCount] = useState(initialValue);

  const increment = useCallback(() => {
    const newCount = count + 1;
    setCount(newCount);
    if (onChange) {
      onChange(newCount);
    }
  }, [count, onChange]);

  const decrement = useCallback(() => {
    const newCount = count - 1;
    setCount(newCount);
    if (onChange) {
      onChange(newCount);
    }
  }, [count, onChange]);

  const reset = useCallback(() => {
    setCount(initialValue);
    if (onChange) {
      onChange(initialValue);
    }
  }, [initialValue, onChange]);

  return (
    <div className="counter">
      <div className="counter-display">{count}</div>
      <button onClick={increment}>+</button>
      <button onClick={decrement}>-</button>
      <button onClick={reset}>Reset</button>
    </div>
  );
};

/**
 * Hook for managing form state
 * @param {Object} initialValues - Initial form values
 * @returns {Object} Form state and handlers
 */
export const useForm = (initialValues) => {
  const [values, setValues] = useState(initialValues);

  const handleChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setValues((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  }, []);

  const reset = useCallback(() => {
    setValues(initialValues);
  }, [initialValues]);

  return { values, handleChange, reset };
};

/**
 * User service for API interactions
 */
class UserService {
  constructor(apiUrl) {
    this.apiUrl = apiUrl;
  }

  async getUsers() {
    const response = await fetch(`${this.apiUrl}/users`);
    return response.json();
  }

  async getUserById(id) {
    const response = await fetch(`${this.apiUrl}/users/${id}`);
    return response.json();
  }

  async createUser(userData) {
    const response = await fetch(`${this.apiUrl}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    return response.json();
  }

  async updateUser(id, userData) {
    const response = await fetch(`${this.apiUrl}/users/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData),
    });
    return response.json();
  }

  async deleteUser(id) {
    const response = await fetch(`${this.apiUrl}/users/${id}`, {
      method: 'DELETE',
    });
    return response.ok;
  }
}

export default UserService;
