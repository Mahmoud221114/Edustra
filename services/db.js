export const DB = {
    async get(key) {
        const data = localStorage.getItem(`edustra_${key}`);
        return data ? JSON.parse(data) : [];
    },

    async set(key, value) {
        localStorage.setItem(`edustra_${key}`, JSON.stringify(value));
    },

    async init() {
        // Seed initial data if empty
        const users = await this.get('users');
        if (users.length === 0) {
            const initialUsers = [
                {
                    id: 1,
                    name: "أحمد المدرس",
                    email: "teacher@test.com",
                    password: "123",
                    role: "teacher"
                },
                {
                    id: 2,
                    name: "محمود الطالب",
                    email: "student@test.com",
                    password: "123",
                    role: "student"
                }
            ];
            await this.set('users', initialUsers);
        }

        const lessons = await this.get('lessons');
        if (lessons.length === 0) {
            const initialLessons = [
                {
                    id: 1,
                    title: "مقدمة في الكيمياء العضوية",
                    subject: "الكيمياء",
                    category: "science",
                    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
                    pdfUrl: "#",
                    createdBy: 1
                },
                {
                    id: 2,
                    title: "التفاضل والتكامل - النهاية",
                    subject: "الرياضيات",
                    category: "math",
                    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
                    pdfUrl: "#",
                    createdBy: 1
                }
            ];
            await this.set('lessons', initialLessons);
        }
    }
};
