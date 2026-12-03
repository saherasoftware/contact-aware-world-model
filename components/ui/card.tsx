import type {ComponentProps} from 'react';
import {twMerge} from 'tailwind-merge';
export function Card({className,...props}:ComponentProps<'section'>){return <section className={twMerge('panel p-5 md:p-6',className)} {...props}/>}
export function CardTitle({className,...props}:ComponentProps<'h2'>){return <h2 className={twMerge('mb-4 text-lg font-semibold tracking-tight',className)} {...props}/>}
