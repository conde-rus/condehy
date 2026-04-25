const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// In-memory storage (replace with database in production)
let users = [];
let posts = [
  {
    id: 1,
    userId: 100,
    userName: 'Andrea Carolina',
    time: '12 h',
    content: 'Digan que los hipopótamos van a testificar contra Uribe y verán que santo remedio 👏',
    image: '',
    likes: [],
    comments: [],
    shares: 0
  },
  {
    id: 2,
    userId: 101,
    userName: 'Conde Conde',
    time: '1 d',
    content: 'Hoy es un buen día para crear mi propia red social.',
    image: 'https://images.unsplash.com/photo-1503023345310-bd7c1de61c7d?auto=format&fit=crop&w=1000&q=80',
    likes: [],
    comments: [],
    shares: 0
  }
];

let conversations = {};

// Initialize sample users with hashed passwords
const initializeUsers = async () => {
  const sampleUsers = [
    { id: 100, name: 'Andrea Carolina', email: 'andrea@facebook.com', password: 'pass123', friends: [101, 102, 103, 104, 105, 106, 107, 108, 109, 110], friendRequests: [] },
    { id: 101, name: 'Conde Conde', email: 'conde@facebook.com', password: 'pass123', friends: [100, 102, 103, 104, 105, 106, 107, 108, 109, 110], friendRequests: [111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130] },
    { id: 102, name: 'Juan Pérez', email: 'juan@facebook.com', password: 'pass123', friends: [100, 101], friendRequests: [] },
    { id: 103, name: 'María López', email: 'maria@facebook.com', password: 'pass123', friends: [100, 101], friendRequests: [] },
    { id: 104, name: 'Carlos Díaz', email: 'carlos@facebook.com', password: 'pass123', friends: [100, 101], friendRequests: [] },
    { id: 105, name: 'Sofia García', email: 'sofia@facebook.com', password: 'pass123', friends: [100, 101], friendRequests: [] },
    { id: 106, name: 'Roberto Martínez', email: 'roberto@facebook.com', password: 'pass123', friends: [100, 101], friendRequests: [] },
    { id: 107, name: 'Laura Rodríguez', email: 'laura@facebook.com', password: 'pass123', friends: [100, 101], friendRequests: [] },
    { id: 108, name: 'Miguel Flores', email: 'miguel@facebook.com', password: 'pass123', friends: [100, 101], friendRequests: [] },
    { id: 109, name: 'Alejandra Ruiz', email: 'alejandra@facebook.com', password: 'pass123', friends: [100, 101], friendRequests: [] },
    { id: 110, name: 'Camila Fernández', email: 'camila@facebook.com', password: 'pass123', friends: [100, 101], friendRequests: [] },
    { id: 111, name: 'Diego Torres', email: 'diego@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 112, name: 'Valentina Reyes', email: 'valentina@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 113, name: 'Santiago Ortiz', email: 'santiago@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 114, name: 'Natalia Morales', email: 'natalia@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 115, name: 'Andrés Navarro', email: 'andres@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 116, name: 'Paula Castillo', email: 'paula@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 117, name: 'Fernando Bravo', email: 'fernando@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 118, name: 'Camilo Peña', email: 'camilo@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 119, name: 'Daniela Salazar', email: 'daniela@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 120, name: 'Diego Ramírez', email: 'diego.r@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 121, name: 'Tamara Fuentes', email: 'tamara@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 122, name: 'Matías Vargas', email: 'matias@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 123, name: 'Marina Castro', email: 'marina@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 124, name: 'Pablo Aguirre', email: 'pablo@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 125, name: 'Mónica Rojas', email: 'monica@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 126, name: 'Luis Bravo', email: 'luis@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 127, name: 'Carolina Salas', email: 'carolina@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 128, name: 'Esteban Avila', email: 'esteban@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 129, name: 'Adriana Méndez', email: 'adriana@facebook.com', password: 'pass123', friends: [], friendRequests: [] },
    { id: 130, name: 'Nicolás Duarte', email: 'nicolas@facebook.com', password: 'pass123', friends: [], friendRequests: [] }
  ];

  for (const user of sampleUsers) {
    const hashedPassword = await bcrypt.hash(user.password, 10);
    users.push({ ...user, password: hashedPassword });
  }
};

initializeUsers();

// JWT Secret
const JWT_SECRET = 'your-secret-key';

// Middleware to verify token
const authenticateToken = (req, res, next) => {
  const token = req.header('Authorization')?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Access denied' });

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(403).json({ error: 'Invalid token' });
    req.user = decoded;
    next();
  });
};

// Routes
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  if (!user) return res.status(400).json({ error: 'User not found' });

  const validPassword = await bcrypt.compare(password, user.password);
  if (!validPassword) return res.status(400).json({ error: 'Invalid password' });

  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET);
  res.json({ token, user: { ...user, password: undefined } });
});

app.post('/api/signup', async (req, res) => {
  const { name, email, password } = req.body;
  const existingUser = users.find(u => u.email === email);
  if (existingUser) return res.status(400).json({ error: 'User already exists' });

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = {
    id: Date.now(),
    name,
    email,
    password: hashedPassword,
    friends: [],
    friendRequests: []
  };
  users.push(newUser);

  const token = jwt.sign({ id: newUser.id, email: newUser.email }, JWT_SECRET);
  res.json({ token, user: { ...newUser, password: undefined } });
});

app.get('/api/me', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json({ ...user, password: undefined });
});

app.get('/api/users', authenticateToken, (req, res) => {
  res.json(users.map(u => ({ ...u, password: undefined })));
});

app.get('/api/posts', authenticateToken, (req, res) => {
  res.json(posts);
});

app.post('/api/posts', authenticateToken, (req, res) => {
  const { content, image } = req.body;
  const user = users.find(u => u.id === req.user.id);
  const newPost = {
    id: Date.now(),
    userId: req.user.id,
    userName: user.name,
    time: 'Ahora',
    content,
    image,
    likes: [],
    comments: [],
    shares: 0
  };
  posts.push(newPost);
  res.json(newPost);
});

app.post('/api/friend-request', authenticateToken, (req, res) => {
  const { targetId } = req.body;
  const targetUser = users.find(u => u.id === targetId);
  if (!targetUser) return res.status(404).json({ error: 'User not found' });

  if (!targetUser.friendRequests.includes(req.user.id)) {
    targetUser.friendRequests.push(req.user.id);
  }
  res.json({ success: true });
});

app.post('/api/accept-friend', authenticateToken, (req, res) => {
  const { requesterId } = req.body;
  const currentUser = users.find(u => u.id === req.user.id);
  const requester = users.find(u => u.id === requesterId);

  if (!requester) return res.status(404).json({ error: 'Requester not found' });

  currentUser.friendRequests = currentUser.friendRequests.filter(id => id !== requesterId);
  if (!currentUser.friends.includes(requesterId)) {
    currentUser.friends.push(requesterId);
  }
  if (!requester.friends.includes(req.user.id)) {
    requester.friends.push(req.user.id);
  }
  res.json({ success: true });
});

app.post('/api/reject-friend', authenticateToken, (req, res) => {
  const { requesterId } = req.body;
  const currentUser = users.find(u => u.id === req.user.id);
  currentUser.friendRequests = currentUser.friendRequests.filter(id => id !== requesterId);
  res.json({ success: true });
});

app.post('/api/messages', authenticateToken, (req, res) => {
  const { toUserId, text } = req.body;
  const key = [req.user.id, toUserId].sort((a, b) => a - b).join('-');
  const message = { from: req.user.id, to: toUserId, text, time: new Date().toLocaleTimeString() };
  if (!conversations[key]) conversations[key] = [];
  conversations[key].push(message);
  res.json({ success: true });
});

app.get('/api/conversations/:userId', authenticateToken, (req, res) => {
  const { userId } = req.params;
  const key = [req.user.id, parseInt(userId)].sort((a, b) => a - b).join('-');
  res.json(conversations[key] || []);
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});