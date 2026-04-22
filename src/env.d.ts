/// <reference types="@dcloudio/types" />

declare namespace UniApp {
  interface Uni {
    requestSubscribeMessage(options: {
      tmplIds: string[]
    }): Promise<Record<string, string>>
  }
}
