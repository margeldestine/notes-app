import { useState } from 'react';
import { Box, TextField, Button, Paper, Typography, Alert } from '@mui/material';
import axios from 'axios';

export default function NoteForm({ currentUser }) {
  const [note, setNote] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser || !note) {
      setMessage('Enter a note and make sure user is selected');
      setMessageType('error');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('id', currentUser);
      formData.append('note', note);

      await axios.post('http://hyeumine.com/newnote.php', formData);
      setMessage('Note posted successfully');
      setMessageType('success');
      setNote('');
    } catch (err) {
      setMessage('Failed to post note');
      setMessageType('error');
      console.error(err);
    }
  };

  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h4">Create Note</Typography>
      {currentUser && (
        <Typography variant="subtitle1" color="primary" sx={{ mt: 1 }}>
          Posting as User ID: {currentUser}
        </Typography>
      )}
      <Paper sx={{ p: 2, mt: 2 }}>
        <form onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Your Note"
            multiline
            rows={4}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            margin="normal"
            required
            disabled={!currentUser}
            placeholder={!currentUser ? "Create a user first to post notes" : ""}
          />
          <Button 
            type="submit" 
            variant="contained" 
            disabled={!currentUser}
          >
            Post Note
          </Button>
        </form>
        {message && <Alert severity={messageType} sx={{ mt: 2 }}>{message}</Alert>}
      </Paper>
    </Box>
  );
}