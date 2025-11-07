


export type Comments = {
    _id: string;
    
    user: string;
    body: string;
    likes?: number;
    dislikes?: number;
    reactions?: Record<string, number>;
    createAt: Date;
    
};

export type Post = {
    _id?: string;
    title?: string;
    content?: string;
    author?: string;
    likes?: number;
    comments?: Array<Comments>;
    createAt?: Date;
};