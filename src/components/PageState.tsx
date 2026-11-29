import { Alert, Spin } from 'antd';
import { LoadingOutlined } from '@ant-design/icons';
import { getErrorMessage } from '../api/errors';

export function PageLoader() {
    return (
        <div className="w-full flex justify-center items-center py-16">
            <Spin indicator={<LoadingOutlined spin />} size="large" />
        </div>
    );
}

export function ErrorMessage({ error }: { error: unknown }) {
    if (!error) {
        return null;
    }
    return <Alert type="error" showIcon message={getErrorMessage(error)} className="my-3" />;
}
