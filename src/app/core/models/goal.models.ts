/**
 * PASO 2: Modelo Goal
 *
 * ¿Por qué necesitamos interfaces?
 * - TypeScript usa interfaces para saber la estructura de los datos
 * - Nos da autocompletado en el editor
 * - Detecta errores en tiempo de compilación si usamos propiedades incorrectas
 *
 * Esta interfaz debe coincidir con el modelo del backend (goal.model.ts)
 */

/**
 * Representa una meta individual
 * Los campos coinciden con el esquema Mongoose del backend
 */
export interface Goal {
  _id: string; // ID único generado por MongoDB
  title: string; // Nombre/objetivo de la meta (requerido)
  description?: string; // Descripción opcional
  dueDate: string; // Fecha de cumplimiento (viene como string ISO del backend)
  status: GoalStatus; // Estado actual de la meta
  priority: GoalPriority; // Prioridad de la meta
  createdBy: GoalCreator; // Usuario que creó la meta (populate del backend)
  createdAt: string; // Timestamp de creación
  updatedAt: string; // Timestamp de última actualización
}

/**
 * Estados posibles de una meta
 * Deben coincidir con el enum del backend
 */
export type GoalStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

/**
 * Prioridades posibles
 */
export type GoalPriority = 'low' | 'medium' | 'high';

/**
 * Información del creador (viene del populate en el backend)
 */
export interface GoalCreator {
  _id: string;
  name: string;
  email: string;
}

/**
 * Respuesta del backend al listar metas
 * GET /api/metas
 */
export interface GoalsResponse {
  success: boolean;
  count: number;
  data: Goal[];
}

/**
 * Respuesta del backend al crear/actualizar una meta
 * POST /api/metas, PUT /api/metas/:id
 */
export interface GoalResponse {
  success: boolean;
  data: Goal;
  message?: string; // Mensaje opcional (ej: "Meta eliminada exitosamente")
}

/**
 * Datos para crear una nueva meta
 * Solo enviamos los campos que el usuario puede definir
 */
export interface CreateGoalDto {
  title: string;
  description?: string;
  dueDate: string; // Formato ISO: "2024-12-31"
  priority?: GoalPriority;
}

/**
 * Datos para actualizar una meta existente
 * Todos los campos son opcionales (PATCH semántico)
 */
export interface UpdateGoalDto {
  title?: string;
  description?: string;
  dueDate?: string;
  status?: GoalStatus;
  priority?: GoalPriority;
}
