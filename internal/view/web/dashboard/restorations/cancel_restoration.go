package restorations

import (
	"net/http"

	"github.com/eduardolat/pgbackweb/internal/view/web/respondhtmx"
	"github.com/labstack/echo/v4"
)

func (h *handlers) cancelRestorationHandler(c echo.Context) error {
	ctx := c.Request().Context()

	restorationID := c.Param("restorationID")
	if restorationID == "" {
		return c.String(http.StatusBadRequest, "restoration ID is required")
	}

	err := h.servs.RestorationsService.CancelRestoration(ctx, restorationID)
	if err != nil {
		return respondhtmx.ToastError(c, err.Error())
	}

	return respondhtmx.ToastSuccessWithRefresh(
		c, "Restoration cancelled successfully. Refreshing page...",
	)
}
