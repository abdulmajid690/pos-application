import * as React from "react";

type Props = {
  show: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  message?: string;
};

const ConfirmModal = ({
  show,
  onConfirm,
  onCancel,
  message = "Are you sure?",
}: Props) => {
  if (!show) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 animate-fadeIn scale-100">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">{message}</h2>
        <div className="flex justify-center gap-4 mt-6">
          <button
            onClick={onConfirm}
            className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-full transition duration-300"
          >
            Confirm
          </button>
          <button
            onClick={onCancel}
            className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-6 py-2 rounded-full transition duration-300"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
