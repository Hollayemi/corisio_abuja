import { MainLayout } from '@/app/components/wrapper'
import React from 'react'
import CompareBar from '@/app/components/compare/CompareBar'

const CustomerMainLayout = ({ children }: { children: React.ReactNode }) => {
    return (
        <MainLayout>
            {children}
            <CompareBar />
        </MainLayout>
    )
}

export default CustomerMainLayout
