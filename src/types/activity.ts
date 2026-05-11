export type ActivityCategory = "全部" | "讲座" | "比赛" | "社团";

export type ActivityCover = "lecture" | "contest" | "club" | "volunteer";

export interface Activity {
  id: string;
  title: string;
  cover: ActivityCover;
  category: Exclude<ActivityCategory, "全部">;
  date: string;
  location: string;
  organizer: string;
  summary: string;
  content: string;
  notice: string[];
  isFavorite: boolean;
  featured?: boolean;
}
