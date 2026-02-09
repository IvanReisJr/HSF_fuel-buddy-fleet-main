import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { User, CreateUserDTO } from '@/types/user';

export const useUsers = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users/');
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const addUser = async (data: CreateUserDTO) => {
    try {
      const response = await api.post('/users/', data);
      setUsers((prev) => [...prev, response.data]);
      return response.data;
    } catch (error) {
      console.error('Error adding user:', error);
      throw error;
    }
  };

  const updateUser = async (id: number, data: Partial<User>) => {
    try {
      const response = await api.patch(`/users/${id}/`, data);
      setUsers((prev) => prev.map((u) => (u.id === id ? response.data : u)));
      return response.data;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  };

  const resetPassword = async (id: number) => {
    try {
      await api.post(`/users/${id}/reset_password/`);
    } catch (error) {
      console.error('Error resetting password:', error);
      throw error;
    }
  };

  const deleteUser = async (id: number) => {
    try {
      await api.delete(`/users/${id}/`);
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  };

  return {
    users,
    isLoading,
    addUser,
    updateUser,
    resetPassword,
    deleteUser,
    refresh: fetchUsers,
  };
};
