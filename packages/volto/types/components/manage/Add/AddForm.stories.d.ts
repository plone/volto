export namespace schema {
    let title: string;
    let fieldsets: {
        id: string;
        title: string;
        fields: string[];
    }[];
    namespace properties {
        export namespace title_1 {
            let title_2: string;
            export { title_2 as title };
            export let type: string;
        }
        export { title_1 as title };
        export namespace description {
            let title_3: string;
            export { title_3 as title };
            let type_1: string;
            export { type_1 as type };
            export let widget: string;
        }
        export namespace subjects {
            let title_4: string;
            export { title_4 as title };
            let type_2: string;
            export { type_2 as type };
            export namespace items {
                let type_3: string;
                export { type_3 as type };
            }
            let widget_1: string;
            export { widget_1 as widget };
            export namespace multilingual_options {
                let language_independent: boolean;
            }
        }
    }
    let required: string[];
}
export const Default: any;
export const WithInitialFormData: any;
export const WithError: any;
declare namespace _default {
    let title_5: string;
    export { title_5 as title };
    export { AddForm as component };
    export let excludeStories: string[];
    export let decorators: ((Story: any) => React.JSX.Element)[];
    export namespace argTypes {
        namespace initialFormData {
            let description_1: string;
            export { description_1 as description };
        }
        namespace requestError {
            let description_2: string;
            export { description_2 as description };
        }
    }
}
export default _default;
import AddForm from './AddForm';
import React from 'react';
