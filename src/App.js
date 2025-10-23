import './App.css';
import { useState } from 'react';
import UserForm from './components/UserForm';
import NoteForm from './components/NoteForm';
import UserNotes from './components/UserNotes';
import NoteList from './components/NoteList';

function App() {
  const [currentUser, setCurrentUser] = useState(null);

  return (
    <div className="App">
      <div className="container">
        {/* 1. Create New User */}
        <UserForm setCurrentUser={setCurrentUser} />

        {/* 2. Insert New Note */}
        <NoteForm currentUser={currentUser} />

        {/* 3. Display Notes of a particular user */}
        <UserNotes currentUser={currentUser} />

        {/* 4. Display All Notes */}
        <NoteList />
      </div>
    </div>
  );
}

export default App;