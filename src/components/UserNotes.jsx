import React, { useState, useEffect } from 'react';
import { Box, Typography, Card, CardContent, Grid, TextField, Button, Alert, CircularProgress } from '@mui/material';
import axios from 'axios';

export default function UserNotes({ currentUser }) {
  const [userId, setUserId] = useState('');
  const [notes, setNotes] = useState([]);
  const [error, setError] = useState('');
  const [userInfo, setUserInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setUserId(currentUser);
    }
  }, [currentUser]);

  const fetchNotes = async () => {
    if (!userId) {
      setError('Please enter a User ID');
      return;
    }

    setLoading(true);
    setError('');
    setUserInfo(null);
    setNotes([]);

    try {
      const response = await axios.get(`http://hyeumine.com/mynotes.php?id=${userId}`, {
        timeout: 10000
      });
      
      console.log('Raw API response:', response.data);
      
      let notesData = [];
      let userData = null;

      // Handle the expected JSON array format
      if (Array.isArray(response.data)) {
        // Format: [{ id: 1, note: "content", date: "timestamp" }, ...]
        notesData = response.data.map(item => ({
          id: item.id,
          note: item.note,
          date: item.date
        }));
      }
      // If it's an object with notes array (current broken format)
      else if (response.data && response.data.notes && Array.isArray(response.data.notes)) {
        console.log('Converting from broken format to expected format...');
        notesData = response.data.notes.map((noteArray, index) => {
          // Handle both array format ["note", "date"] and object format
          if (Array.isArray(noteArray)) {
            return {
              id: index + 1,
              note: noteArray[0] || '',
              date: noteArray[1] || new Date().toISOString()
            };
          } else if (typeof noteArray === 'object') {
            return {
              id: noteArray.id || index + 1,
              note: noteArray.note || noteArray.content || '',
              date: noteArray.date || noteArray.created_at || new Date().toISOString()
            };
          } else {
            return {
              id: index + 1,
              note: String(noteArray),
              date: new Date().toISOString()
            };
          }
        });
      }
      // If it's a single note object
      else if (response.data && typeof response.data === 'object') {
        notesData = [{
          id: response.data.id || 1,
          note: response.data.note || response.data.content || '',
          date: response.data.date || response.data.created_at || new Date().toISOString()
        }];
      }

      console.log('Processed notes data:', notesData);

      // Set the formatted notes
      setNotes(notesData);
      
      if (notesData.length === 0) {
        setError('No notes found for this user');
      } else {
        setError('');
      }
      
    } catch (err) {
      console.error('Error fetching user notes:', err);
      if (err.response && err.response.status === 404) {
        setError('User not found or has no notes');
      } else if (err.response) {
        setError(`Server error: ${err.response.status} - ${err.response.data}`);
      } else {
        setError('Failed to fetch notes. Please check your connection and try again.');
      }
      setNotes([]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      fetchNotes();
    }
  };

  const formatDate = (dateString) => {
    try {
      const date = new Date(dateString);
      return isNaN(date.getTime()) ? dateString : date.toLocaleString();
    } catch {
      return dateString;
    }
  };

  return (
    <Box sx={{ mt: 4 }}>
      <Typography variant="h5" gutterBottom>
        User Notes
      </Typography>

      <Box sx={{ display: 'flex', gap: 2, mb: 2, alignItems: 'center' }}>
        <TextField
          label="Enter User ID"
          type="number"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          onKeyPress={handleKeyPress}
          sx={{ flexGrow: 1 }}
          placeholder={currentUser ? `Current user: ${currentUser}` : ''}
          disabled={loading}
        />
        <Button 
          variant="contained" 
          onClick={fetchNotes}
          disabled={loading || !userId}
        >
          {loading ? 'Loading...' : 'Fetch Notes'}
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
          <CircularProgress />
        </Box>
      )}

      <Grid container spacing={2}>
        {notes.map((note) => (
          <Grid item xs={12} sm={6} md={4} key={note.id}>
            <Card sx={{ 
              height: '100%',
              display: 'flex',
              flexDirection: 'column'
            }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Note ID: {note.id}
                </Typography>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    mb: 2,
                    whiteSpace: 'pre-wrap',
                    minHeight: '60px'
                  }}
                >
                  {note.note}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Posted: {formatDate(note.date)}
                </Typography>
                {userId && (
                  <Typography variant="caption" color="primary" sx={{ display: 'block', mt: 0.5 }}>
                    User ID: {userId}
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {!loading && notes.length === 0 && userId && !error && (
        <Typography variant="body1" sx={{ mt: 2, textAlign: 'center', color: 'text.secondary' }}>
          No notes found for User ID: {userId}
        </Typography>
      )}
    </Box>
  );
}