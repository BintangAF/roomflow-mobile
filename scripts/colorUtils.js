export const getStatusColor = (status: string) => {
    switch (status) {
    case 'disetujui':
        return '#2E7D32';
    case 'ditolak':
        return '#C62828';
    case 'menunggu':
        return '#0288D1';
    case 'dibatalkan':
        return '#FB8C00';
    default:
        return 'black';
    }
};