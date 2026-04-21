import { DB } from './db.js';

export const Auth = {
    async register(name, email, password, role) {
        const users = await DB.get('users');
        if (users.find(u => u.email === email)) throw new Error('البريد الإلكتروني موجود بالفعل');
        
        const newUser = {
            id: Date.now(),
            name,
            email,
            password,
            role
        };
        
        users.push(newUser);
        await DB.set('users', users);
        return this.login(email, password);
    },

    async login(email, password) {
        const users = await DB.get('users');
        const user = users.find(u => u.email === email && u.password === password);
        
        if (!user) throw new Error('بيانات الدخول غير صحيحة');
        
        localStorage.setItem('edustra_session', JSON.stringify(user));
        return user;
    },

    logout() {
        localStorage.removeItem('edustra_session');
        window.location.reload();
    },

    getUser() {
        const session = localStorage.getItem('edustra_session');
        return session ? JSON.parse(session) : null;
    },

    isAuthenticated() {
        return !!this.getUser();
    },

    getRole() {
        const user = this.getUser();
        return user ? user.role : null;
    }
};
