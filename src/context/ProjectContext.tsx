import React, { createContext, useContext, useReducer, ReactNode } from 'react';

interface Project {
  id: string;
  name: string;
  type: 'photo' | 'video' | 'audio' | '3d';
  data: any;
  createdAt: Date;
  lastModified: Date;
}

interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
}

type ProjectAction = 
  | { type: 'LOAD_PROJECTS'; payload: Project[] }
  | { type: 'CREATE_PROJECT'; payload: Project }
  | { type: 'UPDATE_PROJECT'; payload: Project }
  | { type: 'DELETE_PROJECT'; payload: string }
  | { type: 'SET_CURRENT_PROJECT'; payload: Project | null };

const ProjectContext = createContext<{
  state: ProjectState;
  dispatch: React.Dispatch<ProjectAction>;
} | null>(null);

const projectReducer = (state: ProjectState, action: ProjectAction): ProjectState => {
  switch (action.type) {
    case 'LOAD_PROJECTS':
      return { ...state, projects: action.payload };
    case 'CREATE_PROJECT':
      const newProjects = [...state.projects, action.payload];
      localStorage.setItem('mediaToolsProjects', JSON.stringify(newProjects));
      return { ...state, projects: newProjects };
    case 'UPDATE_PROJECT':
      const updatedProjects = state.projects.map(p => 
        p.id === action.payload.id ? action.payload : p
      );
      localStorage.setItem('mediaToolsProjects', JSON.stringify(updatedProjects));
      return { ...state, projects: updatedProjects };
    case 'DELETE_PROJECT':
      const filteredProjects = state.projects.filter(p => p.id !== action.payload);
      localStorage.setItem('mediaToolsProjects', JSON.stringify(filteredProjects));
      return { ...state, projects: filteredProjects };
    case 'SET_CURRENT_PROJECT':
      return { ...state, currentProject: action.payload };
    default:
      return state;
  }
};

export const ProjectProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(projectReducer, {
    projects: [],
    currentProject: null
  });

  // Load projects from localStorage on init
  React.useEffect(() => {
    const savedProjects = localStorage.getItem('mediaToolsProjects');
    if (savedProjects) {
      try {
        const projects = JSON.parse(savedProjects);
        dispatch({ type: 'LOAD_PROJECTS', payload: projects });
      } catch (error) {
        console.error('Error loading projects:', error);
      }
    }
  }, []);

  return (
    <ProjectContext.Provider value={{ state, dispatch }}>
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjects = () => {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProjects must be used within ProjectProvider');
  }
  return context;
};