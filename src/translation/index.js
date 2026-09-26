
import { initReactI18next } from "react-i18next";
import * as resources from './resource'
import i18next from "i18next";
import { store } from "../store";


i18next.use(initReactI18next).init({
    compatibilityJSON: 'v4',
    resources: {
        ...Object.entries(resources).reduce(
            (acc, [key, value]) => ({
                ...acc,
                [key]: {
                    translation: value
                },
            }),
            {},
        ),
    },
    lng: store.getState()?.userauth?.selectedAppLanguage ?? 'en',
    fallbackLng: 'en'
})

export default i18next