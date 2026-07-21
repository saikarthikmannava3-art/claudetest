import { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, Star, X, Save, Tag } from 'lucide-react';

interface Note {
  id: string;
  title: string;
  content: string;
  starred: boolean;
  created_at: string;
  updated_at: string;
  tags: string[];
}

export const Notes = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [newNote, setNewNote] = useState({ title: '', content: '', tags: '' });

  // Load notes from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('spa_notes');
    if (saved) {
      setNotes(JSON.parse(saved));
    } else {
      // Create default note with tokens
      const defaultNote: Note = {
        id: Date.now().toString(),
        title: 'API Tokens & Credentials',
        content: `# Jira Token
YOUR_JIRA_API_TOKEN_HERE

# Confluence Token
YOUR_JIRA_API_TOKEN_HERE

# GitHub Token
(Add your GitHub token here)

# Email
saikarthik.mannava@sephora.com

# Jira Board
https://jira.sephora.com/secure/RapidBoard.jspa?rapidView=1590

# GitHub Org
Sephora-US-MarTechData`,
        starred: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        tags: ['credentials', 'tokens', 'important'],
      };
      setNotes([defaultNote]);
      localStorage.setItem('spa_notes', JSON.stringify([defaultNote]));
    }
  }, []);

  // Save notes to localStorage whenever they change
  useEffect(() => {
    if (notes.length > 0) {
      localStorage.setItem('spa_notes', JSON.stringify(notes));
    }
  }, [notes]);

  const handleCreateNote = () => {
    if (!newNote.title.trim()) return;

    const note: Note = {
      id: Date.now().toString(),
      title: newNote.title,
      content: newNote.content,
      starred: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      tags: newNote.tags.split(',').map(t => t.trim()).filter(t => t),
    };

    setNotes([note, ...notes]);
    setNewNote({ title: '', content: '', tags: '' });
    setIsCreating(false);
  };

  const handleUpdateNote = () => {
    if (!editingNote) return;

    setNotes(notes.map(n =>
      n.id === editingNote.id
        ? { ...editingNote, updated_at: new Date().toISOString() }
        : n
    ));
    setEditingNote(null);
  };

  const handleDeleteNote = (id: string) => {
    if (confirm('Delete this note?')) {
      setNotes(notes.filter(n => n.id !== id));
    }
  };

  const handleToggleStar = (id: string) => {
    setNotes(notes.map(n =>
      n.id === id ? { ...n, starred: !n.starred } : n
    ));
  };

  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold text-sephora-black mb-2">My Notes</h1>
          <p className="text-primary-600">Your personal knowledge base • {notes.length} notes</p>
        </div>

        <button
          onClick={() => setIsCreating(true)}
          className="px-6 py-3 bg-gradient-to-r from-accent-gold to-accent-light-gold text-sephora-black font-semibold rounded-xl hover:shadow-lg transition-all flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          New Note
        </button>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-primary-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search notes by title, content, or tags..."
            className="w-full pl-10 pr-4 py-3 bg-white border border-primary-200 rounded-xl focus:border-accent-gold outline-none transition-colors"
          />
        </div>
      </div>

      {/* Create Note Modal */}
      {isCreating && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-sephora-black">Create New Note</h2>
              <button
                onClick={() => setIsCreating(false)}
                className="p-2 hover:bg-primary-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">
                  Title
                </label>
                <input
                  type="text"
                  value={newNote.title}
                  onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                  placeholder="Note title..."
                  className="w-full px-4 py-3 bg-white border border-primary-200 rounded-xl focus:border-accent-gold outline-none transition-colors"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">
                  Content
                </label>
                <textarea
                  value={newNote.content}
                  onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                  placeholder="Write your note here... (supports markdown)"
                  rows={12}
                  className="w-full px-4 py-3 bg-white border border-primary-200 rounded-xl focus:border-accent-gold outline-none transition-colors font-mono text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">
                  <Tag className="w-4 h-4 inline mr-2" />
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={newNote.tags}
                  onChange={(e) => setNewNote({ ...newNote, tags: e.target.value })}
                  placeholder="work, important, credentials..."
                  className="w-full px-4 py-3 bg-white border border-primary-200 rounded-xl focus:border-accent-gold outline-none transition-colors"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleCreateNote}
                  className="flex-1 px-6 py-3 bg-sephora-black text-white font-semibold rounded-xl hover:bg-primary-800 transition-all flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Save Note
                </button>
                <button
                  onClick={() => setIsCreating(false)}
                  className="px-6 py-3 bg-white border border-primary-200 text-primary-700 font-semibold rounded-xl hover:bg-primary-50 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit Note Modal */}
      {editingNote && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-sephora-black">Edit Note</h2>
              <button
                onClick={() => setEditingNote(null)}
                className="p-2 hover:bg-primary-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">
                  Title
                </label>
                <input
                  type="text"
                  value={editingNote.title}
                  onChange={(e) => setEditingNote({ ...editingNote, title: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-primary-200 rounded-xl focus:border-accent-gold outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">
                  Content
                </label>
                <textarea
                  value={editingNote.content}
                  onChange={(e) => setEditingNote({ ...editingNote, content: e.target.value })}
                  rows={12}
                  className="w-full px-4 py-3 bg-white border border-primary-200 rounded-xl focus:border-accent-gold outline-none transition-colors font-mono text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-primary-700 mb-2">
                  <Tag className="w-4 h-4 inline mr-2" />
                  Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={editingNote.tags.join(', ')}
                  onChange={(e) => setEditingNote({
                    ...editingNote,
                    tags: e.target.value.split(',').map(t => t.trim()).filter(t => t)
                  })}
                  className="w-full px-4 py-3 bg-white border border-primary-200 rounded-xl focus:border-accent-gold outline-none transition-colors"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  onClick={handleUpdateNote}
                  className="flex-1 px-6 py-3 bg-sephora-black text-white font-semibold rounded-xl hover:bg-primary-800 transition-all flex items-center justify-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Update Note
                </button>
                <button
                  onClick={() => setEditingNote(null)}
                  className="px-6 py-3 bg-white border border-primary-200 text-primary-700 font-semibold rounded-xl hover:bg-primary-50 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredNotes.map((note) => (
          <div key={note.id} className="bg-white border border-primary-200 rounded-2xl p-6 hover:shadow-lg hover:border-accent-gold transition-all relative group">
            <button
              onClick={() => handleToggleStar(note.id)}
              className="absolute top-4 right-4 p-1.5 hover:bg-accent-gold/10 rounded-lg transition-colors"
            >
              <Star
                className={`w-5 h-5 ${note.starred ? 'fill-accent-gold text-accent-gold' : 'text-primary-300'}`}
              />
            </button>

            <h3 className="text-lg font-bold text-sephora-black mb-3 pr-10">
              {note.title}
            </h3>

            <p className="text-sm text-primary-700 mb-4 line-clamp-6 whitespace-pre-wrap font-mono">
              {note.content}
            </p>

            {note.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {note.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-accent-gold/10 text-primary-700 text-xs font-medium rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            <div className="flex items-center justify-between pt-4 border-t border-primary-100">
              <p className="text-xs text-primary-500">
                {new Date(note.updated_at).toLocaleDateString()}
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setEditingNote(note)}
                  className="p-2 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Edit className="w-4 h-4 text-blue-600" />
                </button>
                <button
                  onClick={() => handleDeleteNote(note.id)}
                  className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4 text-red-600" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredNotes.length === 0 && (
        <div className="text-center py-16">
          <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-8 h-8 text-primary-400" />
          </div>
          <h3 className="text-lg font-semibold text-sephora-black mb-2">No notes found</h3>
          <p className="text-primary-600 mb-6">
            {searchTerm ? 'Try a different search term' : 'Create your first note to get started'}
          </p>
          {!searchTerm && (
            <button
              onClick={() => setIsCreating(true)}
              className="px-6 py-3 bg-accent-gold text-sephora-black font-semibold rounded-xl hover:shadow-lg transition-all inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Create Note
            </button>
          )}
        </div>
      )}
    </div>
  );
};
