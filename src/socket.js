import { io } from 'socket.io-client';

const storedSessionID = localStorage.getItem('sessionID');
const storedUsername = localStorage.getItem('username');
const newUsername = `User-${Math.random().toString(36).substr(2, 9)}`;

const socket = io(process.env.REACT_APP_SERVER_URL, {
	autoConnect: false,
	auth: {
		sessionID: storedSessionID || null,
		username: storedUsername || newUsername,
	},
});

socket.on('connect', () => {
	const session = localStorage.getItem('sessionID');
	socket.sessionID = session
	if (!session || session === 'undefined') {
		socket.on('session', ({ sessionID }) => {
			localStorage.setItem('sessionID', sessionID);
			// localStorage.setItem('username', newUsername);
		});
	}
});

export default socket;
