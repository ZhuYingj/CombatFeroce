export interface FormPlayer {
    name: string;
    imageAvatarUrl: string;
    stats: {
        vie: number;
        rapidite: number;
        attaque: number;
        defense: number;
      };
    dice4Value: string;
    dice6Value: string;
}
