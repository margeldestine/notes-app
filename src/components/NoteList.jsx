import { useState, useEffect } from 'react';
import { Box, Typography, Card, CardContent, Grid, Button, Alert, CircularProgress } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import axios from 'axios';

export default function NoteList() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fast HTML parsing using regex
  const parseNotesFromHTML = (htmlString) => {
    const notes = [];
    
    try {
      // Look for table structure
      const tableRegex = /<table[^>]*>([\s\S]*?)<\/table>/i;
      const tableMatch = htmlString.match(tableRegex);
      
      if (!tableMatch) return notes;

      const tableContent = tableMatch[1];
      const rowRegex = /<tr[^>]*>([\s\S]*?)<\/tr>/gi;
      const rowMatches = tableContent.match(rowRegex) || [];
      
      for (let i = 0; i < rowMatches.length; i++) {
        const row = rowMatches[i];
        const cellRegex = /<td[^>]*>([\s\S]*?)<\/td>/gi;
        const cellMatches = row.match(cellRegex) || [];
        
        if (cellMatches.length >= 4) {
          // Extract text from HTML cells
          const extractText = (html) => {
            return html.replace(/<[^>]*>/g, '').trim();
          };
          
          const firstname = extractText(cellMatches[0]);
          const lastname = extractText(cellMatches[1]);
          const noteContent = extractText(cellMatches[2]);
          const date = extractText(cellMatches[3]);
          
          if (noteContent && noteContent !== 'Note') { // Skip header row
            notes.push({
              id: `note-${i}-${Date.now()}`,
              firstname: firstname || 'Anonymous',
              lastname: lastname || 'User',
              note: noteContent,
              date: date,
              user_id: 'unknown'
            });
          }
        }
      }
      
      return notes;
      
    } catch (err) {
      console.error('Error parsing HTML:', err);
      return [];
    }
  };

  const fetchAllNotes = async () => {
    setLoading(true);
    setError('');
    setNotes([]);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    try {
      let response;
      
      // Try direct request first (faster)
      try {
        response = await axios.get('http://hyeumine.com/notesposted.php', {
          timeout: 5000,
          signal: controller.signal,
          headers: {
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          }
        });
        console.log('Direct request successful');
      } catch (directError) {
        console.log('Direct request failed, trying proxy...');
        // Fallback to CORS proxy
        response = await axios.get(
          'https://api.allorigins.win/raw?url=http://hyeumine.com/notesposted.php',
          { 
            timeout: 8000,
            signal: controller.signal
          }
        );
        console.log('Proxy request successful');
      }

      clearTimeout(timeoutId);

      let formattedNotes = [];
      
      if (typeof response.data === 'string') {
        formattedNotes = parseNotesFromHTML(response.data);
      } else if (Array.isArray(response.data)) {
        // Handle JSON array response
        formattedNotes = response.data.map((item, index) => ({
          id: item.id || `note-${index}`,
          firstname: item.firstname || 'Anonymous',
          lastname: item.lastname || 'User',
          note: item.note || item.content || '',
          date: item.date || item.created_at || new Date().toISOString(),
          user_id: item.user_id || 'unknown'
        }));
      } else if (response.data && typeof response.data === 'object') {
        // Handle JSON object response
        const notesArray = response.data.notes || response.data.data || [];
        formattedNotes = notesArray.map((item, index) => ({
          id: item.id || `note-${index}`,
          firstname: item.firstname || 'Anonymous',
          lastname: item.lastname || 'User',
          note: item.note || item.content || '',
          date: item.date || item.created_at || new Date().toISOString(),
          user_id: item.user_id || 'unknown'
        }));
      }
      
      setNotes(formattedNotes);
      
      if (formattedNotes.length === 0) {
        setError('No notes found. Be the first to post a note!');
      }
      
    } catch (err) {
      clearTimeout(timeoutId);
      console.error('Error fetching notes:', err);
      
      if (err.name === 'AbortError' || err.code === 'ECONNABORTED') {
        setError('Request timeout: Please try again in a moment');
      } else {
        setError('Failed to load notes. Please check your connection.');
      }
      setNotes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllNotes();
  }, []);

  const handleRefresh = () => {
    if (!loading) {
      fetchAllNotes();
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Unknown date';
    
    try {
      const parsedDate = new Date(dateString);
      return isNaN(parsedDate.getTime()) ? dateString : parsedDate.toLocaleString();
    } catch {
      return dateString;
    }
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h4">All Notes</Typography>
        <Button 
          variant="outlined" 
          onClick={handleRefresh} 
          disabled={loading}
          startIcon={loading ? <CircularProgress size={16} /> : <RefreshIcon />}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </Button>
      </Box>
      
      {error && (
        <Alert severity={error.includes('No notes') ? 'info' : 'error'} sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading && notes.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={2}>
          {notes.map((note) => (
            <Grid item xs={12} key={note.id}>
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Typography variant="h6" component="h3" gutterBottom color="primary">
                    {note.firstname} {note.lastname}
                  </Typography>
                  <Typography 
                    variant="body1" 
                    sx={{ 
                      mb: 2,
                      whiteSpace: 'pre-wrap',
                      lineHeight: 1.6
                    }}
                  >
                    {note.note}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Posted on: {formatDate(note.date)}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}