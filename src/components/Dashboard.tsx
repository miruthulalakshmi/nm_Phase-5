import { useState, useEffect } from 'react';
import { User, Contact } from '../App';
import { ContactList } from './ContactList';
import { ContactForm } from './ContactForm';
import { Button } from './ui/button';
import { LogOut, Plus, Users } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';

type DashboardProps = {
  user: User;
  onLogout: () => void;
};

export function Dashboard({ user, onLogout }: DashboardProps) {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  useEffect(() => {
    loadContacts();
  }, [user.id]);

  const loadContacts = () => {
    const allContacts = JSON.parse(localStorage.getItem('contacts') || '[]');
    const userContacts = allContacts.filter((c: Contact) => c.userId === user.id);
    setContacts(userContacts);
  };

  const handleAddContact = (contactData: Omit<Contact, 'id' | 'userId' | 'createdAt'>) => {
    const newContact: Contact = {
      ...contactData,
      id: 'contact_' + Date.now(),
      userId: user.id,
      createdAt: new Date().toISOString(),
    };

    const allContacts = JSON.parse(localStorage.getItem('contacts') || '[]');
    allContacts.push(newContact);
    localStorage.setItem('contacts', JSON.stringify(allContacts));
    
    loadContacts();
    setIsAddDialogOpen(false);
  };

  const handleUpdateContact = (contactData: Omit<Contact, 'id' | 'userId' | 'createdAt'>) => {
    if (!editingContact) return;

    const allContacts = JSON.parse(localStorage.getItem('contacts') || '[]');
    const updatedContacts = allContacts.map((c: Contact) =>
      c.id === editingContact.id
        ? { ...c, ...contactData }
        : c
    );
    localStorage.setItem('contacts', JSON.stringify(updatedContacts));
    
    loadContacts();
    setIsEditDialogOpen(false);
    setEditingContact(null);
  };

  const handleDeleteContact = (contactId: string) => {
    const allContacts = JSON.parse(localStorage.getItem('contacts') || '[]');
    const filteredContacts = allContacts.filter((c: Contact) => c.id !== contactId);
    localStorage.setItem('contacts', JSON.stringify(filteredContacts));
    loadContacts();
  };

  const handleEditClick = (contact: Contact) => {
    setEditingContact(contact);
    setIsEditDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-indigo-600 p-2 rounded-lg">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-gray-900">Contact Manager</h1>
                <p className="text-sm text-gray-600">Welcome back, {user.name}</p>
              </div>
            </div>
            <Button variant="outline" onClick={onLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-gray-900">My Contacts</h2>
            <p className="text-gray-600 mt-1">
              Manage your personal and professional contacts
            </p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Add Contact
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Contact</DialogTitle>
              </DialogHeader>
              <ContactForm
                onSubmit={handleAddContact}
                onCancel={() => setIsAddDialogOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Contacts</p>
                <p className="text-gray-900 mt-1">{contacts.length}</p>
              </div>
              <div className="bg-indigo-100 p-3 rounded-lg">
                <Users className="w-6 h-6 text-indigo-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Added This Month</p>
                <p className="text-gray-900 mt-1">
                  {contacts.filter(c => {
                    const contactDate = new Date(c.createdAt);
                    const now = new Date();
                    return contactDate.getMonth() === now.getMonth() && 
                           contactDate.getFullYear() === now.getFullYear();
                  }).length}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <Plus className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-6 border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Categories</p>
                <p className="text-gray-900 mt-1">All</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-lg">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Contact List */}
        <ContactList
          contacts={contacts}
          onEdit={handleEditClick}
          onDelete={handleDeleteContact}
        />

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Contact</DialogTitle>
            </DialogHeader>
            {editingContact && (
              <ContactForm
                initialData={editingContact}
                onSubmit={handleUpdateContact}
                onCancel={() => {
                  setIsEditDialogOpen(false);
                  setEditingContact(null);
                }}
              />
            )}
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}
