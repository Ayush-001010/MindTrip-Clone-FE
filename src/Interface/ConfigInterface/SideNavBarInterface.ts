export default interface SideNavItemInterface {
    title : string;
    icon : "chat" | "explore" | "inspiration" | "favorites" | "blog" | "profile" | "custom-video-editor-icon" | "globe" | "chat-2.0";
    link? : string;
}