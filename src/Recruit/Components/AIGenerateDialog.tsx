import * as React from "react";
import {
  Dialog,
  DialogTrigger,
  DialogSurface,
  DialogTitle,
  DialogBody,
  DialogActions,
  DialogContent,
  Button,
  Spinner,
} from "@fluentui/react-components";
import {
  Briefcase24Regular,
  FlashSparkle24Regular,
  FlashSparkleFilled,
} from "@fluentui/react-icons";

interface AIGenerateDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  content: string;
  isLoading: boolean;
  onRegenerate: () => void;
  onUseContent: () => void;
}

const AIGenerateDialog: React.FC<AIGenerateDialogProps> = ({
  isOpen,
  onOpenChange,
  content,
  isLoading,
  onRegenerate,
  onUseContent,
}) => {
  return (
    <Dialog
      open={isOpen}
      onOpenChange={(e, data) => onOpenChange(data.open)}
      modalType="alert"
    >
      <DialogSurface>
        <DialogBody>
          <DialogContent className="max-h-96 overflow-y-auto">
            <div className="text-center mb-2">
              <div className="mx-auto bg-blue-100 rounded-full w-12 h-12 flex items-center justify-center mb-4">
                <FlashSparkle24Regular className="text-blue-600" />
              </div>
              <div></div>
              <DialogTitle className="font-bold text-gray-900 mb-2">
                AI Generated Content
              </DialogTitle>
              <p className="text-gray-600">
                Please use the AI generated Content
              </p>
            </div>

            {isLoading ? (
              <div className="flex flex-col items-center justify-center p-8">
                <Spinner />
                <p className="mt-4 text-gray-600">Generating content...</p>
              </div>
            ) : (
              <div
                dangerouslySetInnerHTML={{ __html: content }}
                className="whitespace-pre-wrap border border-gray-200 rounded-lg p-4 bg-gray-50 text-gray-800"
              />
            )}
          </DialogContent>
          <DialogActions className="flex w-max">
            <Button
              appearance="outline"
              className=" !outline-gradient-to-r !from-[#0066ff] !to-[#ff0501]  "
              onClick={onRegenerate}
              disabled={isLoading}
              icon={<FlashSparkleFilled primaryFill={"#0066ff"} />}
            >
              <div className="!bg-gradient-to-r !from-[#0066ff] !to-[#ff0501] !bg-clip-text !text-transparent !border-gradient-to-r ">
                Re-Generate
              </div>
            </Button>
            <Button
              appearance="primary"
              onClick={onUseContent}
              disabled={isLoading || !content}
            >
              Use Content
            </Button>
            <DialogTrigger disableButtonEnhancement>
              <Button appearance="secondary">Close</Button>
            </DialogTrigger>
          </DialogActions>
        </DialogBody>
      </DialogSurface>
    </Dialog>
  );
};

export default AIGenerateDialog;
