import { initialQuery } from '../store/queryStore';

export const countQuery = 'return count(elements("Student"))';
export const invalidQuery = initialQuery.replace('where', 'wher');
