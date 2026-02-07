import { supabase } from '../lib/supabase';
import { ROIProject } from '../types';

// Helper to get or create a simulated user ID
const getUserId = () => {
    let userId = localStorage.getItem('roi_user_id');
    if (!userId) {
        userId = 'user_' + Math.random().toString(36).substr(2, 9);
        localStorage.setItem('roi_user_id', userId);
    }
    return userId;
};

export const projectService = {
    async fetchProjects(): Promise<ROIProject[]> {
        const userId = getUserId();
        const { data, error } = await supabase
            .from('roi_projects')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: false });

        if (error) {
            console.error('Error fetching projects:', error);
            throw error;
        }

        return data.map((item: any) => ({
            id: item.id,
            name: item.name,
            roi: Number(item.roi),
            netProfit: Number(item.net_profit),
            date: item.date,
            initialCost: Number(item.initial_cost),
            monthlyCost: Number(item.monthly_cost),
            duration: item.duration,
            revenue: Number(item.revenue),
            icon: item.icon,
            color: item.color
        }));
    },

    async createProject(project: Omit<ROIProject, 'id'>): Promise<ROIProject> {
        const userId = getUserId();

        // Map camelCase to snake_case for DB
        const dbPayload = {
            name: project.name,
            roi: project.roi,
            net_profit: project.netProfit,
            date: project.date,
            initial_cost: project.initialCost,
            monthly_cost: project.monthlyCost,
            duration: project.duration,
            revenue: project.revenue,
            icon: project.icon,
            color: project.color,
            user_id: userId
        };

        const { data, error } = await supabase
            .from('roi_projects')
            .insert([dbPayload])
            .select()
            .single();

        if (error) {
            console.error('Error creating project:', error);
            throw error;
        }

        return {
            id: data.id,
            name: data.name,
            roi: Number(data.roi),
            netProfit: Number(data.net_profit),
            date: data.date,
            initialCost: Number(data.initial_cost),
            monthlyCost: Number(data.monthly_cost),
            duration: data.duration,
            revenue: Number(data.revenue),
            icon: data.icon,
            color: data.color
        };
    },

    async deleteProject(id: string): Promise<void> {
        const { error } = await supabase
            .from('roi_projects')
            .delete()
            .eq('id', id);

        if (error) {
            console.error('Error deleting project:', error);
            throw error;
        }
    }
};
