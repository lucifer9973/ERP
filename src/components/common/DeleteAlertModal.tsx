import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerFooter,
} from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { Trash2, X } from 'lucide-react';
import { useIsMobile } from '@/hooks/useIsMobile';

interface DeleteAlertModalProps {
  open: boolean;
  onClose: () => void;
  onDelete: () => void;
  message?: string;
}

const DeleteAlertModal: React.FC<DeleteAlertModalProps> = ({
  open,
  onClose,
  onDelete,
  message = 'Are you sure you want to delete this item?',
}) => {
  const isMobile = useIsMobile();

  const Content = (
    <>
      <div className="text-gray-600 px-4">{message}</div>
      <div className="flex flex-col justify-end gap-3 px-4 pb-4 pt-4">
        <Button
          variant="outline"
          onClick={onClose}
          className="flex items-center bg-gray-300 hover:bg-gray-400 gap-1"
        >
          <X className="w-4 h-4" /> Cancel
        </Button>
        <Button variant="destructive" onClick={onDelete} className="flex items-center gap-1">
          <Trash2 className="w-4 h-4" /> Delete
        </Button>
      </div>
    </>
  );

  return isMobile ? (
    <Drawer open={open} onOpenChange={onClose}>
      <DrawerContent>
        <DrawerHeader className="py-2">
          <DrawerTitle className="flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-red-600" /> Confirm Deletion
          </DrawerTitle>
        </DrawerHeader>
        {Content}
      </DrawerContent>
    </Drawer>
  ) : (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-red-600" /> Confirm Deletion
          </DialogTitle>
        </DialogHeader>
        <p className="text-gray-600">{message}</p>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={onClose}
            className="flex items-center bg-gray-300 hover:bg-gray-400 gap-1"
          >
            <X className="w-4 h-4" /> Cancel
          </Button>
          <Button variant="destructive" onClick={onDelete} className="flex items-center gap-1">
            <Trash2 className="w-4 h-4" /> Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteAlertModal;
