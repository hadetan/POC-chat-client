import { useEffect, useState } from 'react';
import socket from './socket';

function App() {
	const [message, setMessage] = useState('');
	const [messages, setMessages] = useState([]);
	const [users, setUsers] = useState([]);
	const [username, setUsername] = useState('');
	const [connected, setConnected] = useState(false);

	useEffect(() => {
		if (!socket.connected) {
			socket.connect();
			setConnected(true);
		}

		const sessionHandler = ({ sessionID, userID, username }) => {
			socket.auth = { sessionID };
			localStorage.setItem('sessionID', sessionID);

			localStorage.setItem('userID', userID);
			socket.auth = { username };
			localStorage.setItem('username', username);
			setUsername(username);
		};

		const connectionHandler = () => {
			setConnected(true);
			const storedUsername = localStorage.getItem('username');
			if (storedUsername) {
				setUsername(storedUsername);
			}
		};

		socket.on('connect', () => connectionHandler);
		socket.on('session', sessionHandler);
		socket.on('disconnect', () => setConnected(false));

		const messageHandler = (msg) => {
			setMessages((prev) => [...prev, msg]);
		};
		const messageHistory = (msgs) => {
			setMessages(msgs);
		};
		const handleUsers = (connectedUsers) => {
			setUsers(connectedUsers);
		};

		socket.on('render', messageHistory);
		socket.on('receive message', messageHandler);
		socket.on('user list', handleUsers);

		return () => {
			socket.off('render', messageHistory);
			socket.off('receive message', messageHandler);
			socket.off('user list', handleUsers);
			socket.off('session', sessionHandler);
			socket.disconnect();
		};
	}, []);

	const sendMessage = () => {
		const trimmedMsg = message.trim();
		if (trimmedMsg) {
			socket.emit('send message', { content: trimmedMsg });
			setMessage('');
		}
	};
	const handleDelete = (index) => {
		console.log(index);
		socket.emit('delete message', index);
	};
	return (
		<div style={{ padding: '20px' }}>
			<h2>POC Chat</h2>
			<h5>
				{users.map((user, i) => (
					<p
						key={i}
						style={{
							color:
								username === user ? 'deepskyblue' : 'dimgray',
						}}
					>
						{username === user ? user + ' (You)' : user}
					</p>
				))}
			</h5>
			<div
				style={{
					marginBottom: '10px',
					color: connected ? 'green' : 'red',
				}}
			>
				Status: {connected ? 'Connected' : 'Disconnected'}
			</div>
			<div style={{ marginBottom: '10px' }}>
				{messages.map((msg, i) => (
					<div key={i}>
						<strong title={msg.from}>{msg.username}</strong>:{' '}
						{msg.content}
						<p>{msg.timestamp}</p>
						{socket.sessionID === msg.from && (
							<button onClick={() => handleDelete(i)}>
								delete
							</button>
						)}
					</div>
				))}
			</div>
			<form
				onSubmit={(e) => {
					e.preventDefault();
					setMessages(messages);
				}}
			>
				<input
					value={message}
					onChange={(e) => setMessage(e.target.value)}
					placeholder='Type a message...'
				/>
				<button onClick={sendMessage}>Send</button>
			</form>
		</div>
	);
}

export default App;
