export interface Appointment {
    id: number;
    title: string;
    startTime: string; // HH:mm
    duration: number; // hours
    color: string;
    borderColor: string;
    textColor: string;
    date: string; // YYYY-MM-DD
    category: string;
    type?: 'dot' | 'bar';
    repeat?: string;
}